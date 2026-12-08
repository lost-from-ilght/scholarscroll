import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";
import { UNIVERSITY_CATALOG } from "@/lib/universityCatalog";
import { enrichUniversityLocation } from "@/lib/scraper/enrichLocation";

export const dynamic = "force-dynamic";

const BATCH_SIZE = 15;

export async function GET() {
  const existing = await prisma.university.findMany({
    select: { nameEn: true },
  });
  const existingNames = new Set(existing.map((u) => u.nameEn));
  const remaining = UNIVERSITY_CATALOG.filter((c) => !existingNames.has(c.nameEn)).length;

  return NextResponse.json({
    remainingInCatalog: remaining,
    totalCatalog: UNIVERSITY_CATALOG.length,
  });
}

export async function POST() {
  try {
    const existing = await prisma.university.findMany({
      select: { nameEn: true },
    });
    const existingNames = new Set(existing.map((u) => u.nameEn));

    const candidates = UNIVERSITY_CATALOG.filter(
      (c) => !existingNames.has(c.nameEn)
    );
    const batch = candidates.slice(0, BATCH_SIZE);

    if (batch.length === 0) {
      return NextResponse.json({
        added: [],
        remainingInCatalog: 0,
      });
    }

    // Enrich campus photos & coordinates in parallel for the 15 universities
    const enrichResults = await Promise.allSettled(
      batch.map((u) => enrichUniversityLocation(u.nameEn))
    );

    const createdUniversities = [];
    for (let i = 0; i < batch.length; i++) {
      const item = batch[i];
      const enrichResult = enrichResults[i];
      const enriched =
        enrichResult.status === "fulfilled" ? enrichResult.value : {};
      const s = item.starterScholarship;

      const created = await prisma.university.create({
        data: {
          nameEn: item.nameEn,
          nameZh: item.nameZh,
          region: item.region,
          city: item.city,
          province: item.province,
          latitude: enriched.latitude ?? null,
          longitude: enriched.longitude ?? null,
          campusImageUrl: enriched.campusImageUrl ?? null,
          officialWebsite: item.officialWebsite,
          admissionsUrl: item.admissionsUrl,
          portalUrl: item.portalUrl,
          lastScrapedAt: new Date(),
          scrapeStatus: "IDLE",
          scholarships: {
            create: [
              {
                name: s.name,
                type: s.type,
                degreeLevel: s.degreeLevel,
                coverage: JSON.stringify({
                  tuition: s.tuition,
                  accommodation: s.accommodation,
                  monthlyStipend: s.monthlyStipend,
                  medicalInsurance: s.medicalInsurance,
                }),
                applicationFee: s.applicationFee,
                paymentMethods: s.paymentMethods,
                status: s.status,
                openDate: new Date(s.openDate),
                deadlineDate: new Date(s.deadlineDate),
                intakeTerm: s.intakeTerm,
                requirements: JSON.stringify(s.requirements),
                fields: JSON.stringify(s.fields),
                formLinks: JSON.stringify([
                  { label: "Admissions Portal", url: item.portalUrl },
                  { label: "Official Admissions", url: item.admissionsUrl },
                ]),
                applicationDetails: s.applicationDetails,
                confidenceScore: 85,
                sourceUrl: item.admissionsUrl,
              },
            ],
          },
        },
        include: { scholarships: true },
      });

      createdUniversities.push(serializeUniversity(created));
    }

    const remainingInCatalog = Math.max(0, candidates.length - batch.length);

    return NextResponse.json({
      added: createdUniversities,
      remainingInCatalog,
    });
  } catch (err) {
    console.error("POST /api/universities/load-more error:", err);
    return NextResponse.json(
      { error: "Failed to load more universities" },
      { status: 500 }
    );
  }
}
