import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";
import { discoverChineseUniversities } from "@/lib/scraper/discoverCampusChina";
import { enrichUniversityLocation } from "@/lib/scraper/enrichLocation";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const existing = await prisma.university.findMany({
      select: { nameEn: true },
    });
    const existingNames = existing.map((u) => u.nameEn);

    const { totalPool, selected } = await discoverChineseUniversities(
      existingNames,
      15
    );

    if (totalPool === 0) {
      return NextResponse.json(
        {
          error:
            "Could not reach Wikipedia university directory. Please check network connectivity.",
        },
        { status: 502 }
      );
    }

    if (selected.length === 0) {
      return NextResponse.json({
        discoveredCount: totalPool,
        added: [],
        message: `All ${totalPool} universities from the directory are already tracked.`,
      });
    }

    const enrichResults = await Promise.allSettled(
      selected.map((u) => enrichUniversityLocation(u.nameEn))
    );

    const added = [];
    for (let i = 0; i < selected.length; i++) {
      const item = selected[i];
      const er = enrichResults[i];
      const enriched = er.status === "fulfilled" ? er.value : {};

      const created = await prisma.university.create({
        data: {
          nameEn: item.nameEn,
          nameZh: item.nameEn,
          region: "MAINLAND_CHINA",
          city: "China",
          province: item.province,
          latitude: enriched.latitude ?? null,
          longitude: enriched.longitude ?? null,
          campusImageUrl: enriched.campusImageUrl ?? null,
          officialWebsite: item.officialWebsite,
          admissionsUrl: item.admissionsUrl,
          portalUrl: null,
          scrapeStatus: "IDLE",
          scholarships: {
            create: [
              {
                name: `${item.nameEn} Chinese Government / University Scholarship`,
                type: "CSC",
                degreeLevel: "ALL",
                coverage: JSON.stringify({
                  tuition: "Up to 100% Tuition Waiver (CSC / Provincial)",
                  accommodation: "On-campus dorm or housing subsidy",
                  monthlyStipend: "2,500 – 3,500 RMB/month (CSC)",
                  medicalInsurance: "Comprehensive Medical Insurance",
                }),
                applicationFee: "See official admissions page",
                paymentMethods: "Alipay, WeChat Pay, Bank Transfer",
                status: "OPEN",
                openDate: new Date("2026-11-01"),
                deadlineDate: new Date("2027-03-31"),
                intakeTerm: "Fall 2027",
                requirements: JSON.stringify([
                  "Passport bio-page",
                  "Notarized diploma & official transcripts",
                  "Two recommendation letters",
                  "Study plan / Research proposal",
                  "Language proficiency certificate",
                ]),
                fields: JSON.stringify(["CS", "AI", "ENGINEERING", "BUSINESS"]),
                formLinks: JSON.stringify([
                  { label: "University Website", url: item.officialWebsite },
                ]),
                applicationDetails:
                  "Click 'Re-scrape Now' to extract live scholarship details from the university's admissions page.",
                confidenceScore: 70,
                sourceUrl: item.admissionsUrl,
              },
            ],
          },
        },
        include: { scholarships: true },
      });
      added.push(serializeUniversity(created));
    }

    return NextResponse.json({
      discoveredCount: totalPool,
      added,
      message: `Added ${added.length} new Chinese universities (from ${totalPool} in directory).`,
    });
  } catch (err) {
    console.error("POST /api/universities/discover-csc error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to query university directory",
      },
      { status: 500 }
    );
  }
}
