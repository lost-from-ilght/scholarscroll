import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";
import { UniversityDetailClient } from "@/components/UniversityDetailClient";

export const dynamic = "force-dynamic";

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const university = await prisma.university.findUnique({
    where: { id },
    include: {
      scholarships: {
        orderBy: { deadlineDate: "asc" },
      },
    },
  });

  if (!university) {
    notFound();
  }

  return <UniversityDetailClient initialUniversity={serializeUniversity(university)} />;
}
