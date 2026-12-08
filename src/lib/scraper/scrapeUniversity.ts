import { prisma } from "../prisma";
import { enrichUniversityLocation } from "./enrichLocation";
import { extractScholarshipsWithLLM } from "./extractScholarships";
import { fetchUniversityPage } from "./fetchPage";

function parseSafeDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function normalizeKey(name: string, degreeLevel: string): string {
  return `${name.toLowerCase().replace(/\s+/g, " ").trim()}::${degreeLevel}`;
}

export interface ScrapeUniversityOutcome {
  universityId: string;
  success: boolean;
  scholarshipsUpserted: number;
  error?: string;
}

export async function scrapeUniversity(
  universityId: string
): Promise<ScrapeUniversityOutcome> {
  const university = await prisma.university.findUnique({
    where: { id: universityId },
    include: { scholarships: true },
  });

  if (!university) {
    return {
      universityId,
      success: false,
      scholarshipsUpserted: 0,
      error: "University not found",
    };
  }

  await prisma.university.update({
    where: { id: universityId },
    data: {
      scrapeStatus: "SCRAPING",
      scrapeError: null,
    },
  });

  try {
    // 1. Enrich campus photo & coordinates if missing
    let campusImageUrl = university.campusImageUrl;
    let latitude = university.latitude;
    let longitude = university.longitude;

    if (!campusImageUrl || latitude === null || longitude === null) {
      const enriched = await enrichUniversityLocation(university.nameEn);
      if (!campusImageUrl && enriched.campusImageUrl) {
        campusImageUrl = enriched.campusImageUrl;
      }
      if (latitude === null && enriched.latitude !== undefined) {
        latitude = enriched.latitude;
      }
      if (longitude === null && enriched.longitude !== undefined) {
        longitude = enriched.longitude;
      }
    }

    // 2. Fetch webpage + linked PDF brochures via Playwright
    const pageData = await fetchUniversityPage(university.admissionsUrl);

    // 3. Structured LLM extraction
    const extracted = await extractScholarshipsWithLLM({
      universityNameEn: university.nameEn,
      universityNameZh: university.nameZh,
      region: university.region,
      pageData,
    });

    // 4. Upsert scholarships without duplicating existing records
    const existingByKey = new Map(
      university.scholarships.map((s) => [normalizeKey(s.name, s.degreeLevel), s])
    );

    let upsertedCount = 0;
    for (const item of extracted.scholarships) {
      const key = normalizeKey(item.name, item.degreeLevel);
      const existing = existingByKey.get(key);

      const payload = {
        name: item.name,
        type: item.type,
        degreeLevel: item.degreeLevel,
        coverage: JSON.stringify(item.coverage),
        applicationFee: item.applicationFee,
        paymentMethods: item.paymentMethods,
        status: item.status,
        openDate: parseSafeDate(item.openDate),
        deadlineDate: parseSafeDate(item.deadlineDate),
        intakeTerm: item.intakeTerm,
        requirements: JSON.stringify(item.requirements ?? []),
        fields: JSON.stringify(item.fields ?? []),
        formLinks: JSON.stringify(item.formLinks ?? []),
        applicationDetails: item.applicationDetails,
        confidenceScore: Math.max(0, Math.min(100, Math.round(item.confidenceScore))),
        sourceUrl: university.admissionsUrl,
      };

      if (existing) {
        await prisma.scholarship.update({
          where: { id: existing.id },
          data: payload,
        });
      } else {
        await prisma.scholarship.create({
          data: {
            universityId: university.id,
            ...payload,
          },
        });
      }
      upsertedCount += 1;
    }

    await prisma.university.update({
      where: { id: university.id },
      data: {
        campusImageUrl,
        latitude,
        longitude,
        portalUrl: university.portalUrl || extracted.portalUrl,
        lastScrapedAt: new Date(),
        scrapeStatus: "SUCCESS",
        scrapeError: null,
      },
    });

    return {
      universityId: university.id,
      success: true,
      scholarshipsUpserted: upsertedCount,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown scraping error";
    await prisma.university.update({
      where: { id: university.id },
      data: {
        scrapeStatus: "FAILED",
        scrapeError: message,
      },
    });
    return {
      universityId: university.id,
      success: false,
      scholarshipsUpserted: 0,
      error: message,
    };
  }
}
