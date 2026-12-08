import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";
import { scrapeUniversity } from "@/lib/scraper/scrapeUniversity";
import { enrichUniversityLocation } from "@/lib/scraper/enrichLocation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const region = searchParams.get("region");
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const degreeLevel = searchParams.get("degreeLevel");
    const q = searchParams.get("q")?.trim().toLowerCase();

    const universities = await prisma.university.findMany({
      where: {
        ...(region && region !== "ALL" ? { region } : {}),
      },
      include: {
        scholarships: {
          orderBy: { deadlineDate: "asc" },
        },
      },
      orderBy: { nameEn: "asc" },
    });

    let serialized = universities.map(serializeUniversity);

    if (q) {
      serialized = serialized.filter(
        (u) =>
          u.nameEn.toLowerCase().includes(q) ||
          u.nameZh.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q) ||
          u.province.toLowerCase().includes(q) ||
          u.scholarships.some((s) => s.name.toLowerCase().includes(q))
      );
    }

    if (status || type || degreeLevel) {
      serialized = serialized
        .map((u) => {
          const filteredScholarships = u.scholarships.filter((s) => {
            if (status && status !== "ALL" && s.status !== status) return false;
            if (type && type !== "ALL" && s.type !== type) return false;
            if (
              degreeLevel &&
              degreeLevel !== "ALL" &&
              s.degreeLevel !== degreeLevel &&
              s.degreeLevel !== "ALL"
            ) {
              return false;
            }
            return true;
          });
          return { ...u, scholarships: filteredScholarships };
        })
        .filter((u) => u.scholarships.length > 0);
    }

    return NextResponse.json({ universities: serialized });
  } catch (err) {
    console.error("GET /api/universities error:", err);
    return NextResponse.json(
      { error: "Failed to load universities" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      nameEn?: string;
      nameZh?: string;
      region?: string;
      city?: string;
      province?: string;
      officialWebsite?: string;
      admissionsUrl?: string;
      portalUrl?: string;
    };

    if (!body.nameEn?.trim() || !body.admissionsUrl?.trim() || !body.region) {
      return NextResponse.json(
        { error: "nameEn, region, and admissionsUrl are required." },
        { status: 400 }
      );
    }

    const enriched = await enrichUniversityLocation(body.nameEn.trim());

    const created = await prisma.university.create({
      data: {
        nameEn: body.nameEn.trim(),
        nameZh: body.nameZh?.trim() || body.nameEn.trim(),
        region: body.region,
        city: body.city?.trim() || "Unknown",
        province: body.province?.trim() || body.city?.trim() || "Unknown",
        officialWebsite: body.officialWebsite?.trim() || body.admissionsUrl.trim(),
        admissionsUrl: body.admissionsUrl.trim(),
        portalUrl: body.portalUrl?.trim() || null,
        campusImageUrl: enriched.campusImageUrl ?? null,
        latitude: enriched.latitude ?? null,
        longitude: enriched.longitude ?? null,
        scrapeStatus: "SCRAPING",
      },
      include: { scholarships: true },
    });

    // Trigger immediate scrape in background so POST returns promptly, or await if desired
    void scrapeUniversity(created.id);

    return NextResponse.json(
      { university: serializeUniversity(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/universities error:", err);
    return NextResponse.json(
      { error: "Failed to create university" },
      { status: 500 }
    );
  }
}
