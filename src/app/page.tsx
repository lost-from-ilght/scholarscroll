import { prisma } from "@/lib/prisma";
import { serializeUniversity } from "@/lib/serializers";
import { UNIVERSITY_CATALOG } from "@/lib/universityCatalog";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const universities = await prisma.university.findMany({
    include: {
      scholarships: {
        orderBy: { deadlineDate: "asc" },
      },
    },
    orderBy: { nameEn: "asc" },
  });

  const existingNames = new Set(universities.map((u) => u.nameEn));
  const remainingInCatalog = UNIVERSITY_CATALOG.filter(
    (c) => !existingNames.has(c.nameEn)
  ).length;

  const serialized = universities.map(serializeUniversity);

  return (
    <DashboardClient
      initialUniversities={serialized}
      initialRemainingInCatalog={remainingInCatalog}
    />
  );
}
