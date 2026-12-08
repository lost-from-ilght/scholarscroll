import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";
import { scrapeUniversity } from "@/lib/scraper/scrapeUniversity";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const outcome = await scrapeUniversity(id);

    const updated = await prisma.university.findUnique({
      where: { id },
      include: { scholarships: { orderBy: { deadlineDate: "asc" } } },
    });

    if (!updated) {
      return NextResponse.json({ error: "University not found" }, { status: 404 });
    }

    return NextResponse.json({
      outcome,
      university: serializeUniversity(updated),
    });
  } catch (err) {
    console.error("POST /api/scrape/university/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to scrape university" },
      { status: 500 }
    );
  }
}
