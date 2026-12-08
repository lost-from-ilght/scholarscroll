import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const university = await prisma.university.findUnique({
      where: { id },
      include: {
        scholarships: {
          orderBy: { deadlineDate: "asc" },
        },
      },
    });

    if (!university) {
      return NextResponse.json({ error: "University not found" }, { status: 404 });
    }

    return NextResponse.json({ university: serializeUniversity(university) });
  } catch (err) {
    console.error("GET /api/universities/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load university" },
      { status: 500 }
    );
  }
}
