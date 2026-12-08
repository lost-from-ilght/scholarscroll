import type { Scholarship, University } from "@prisma/client";
import {
  type DegreeLevel,
  type FormLink,
  type Region,
  type ScholarshipCoverage,
  type ScholarshipDTO,
  type ScholarshipStatus,
  type ScholarshipType,
  type ScrapeStatus,
  type StudyField,
  type UniversityDTO,
  safeParseJson,
} from "./types";

const DEFAULT_COVERAGE: ScholarshipCoverage = {
  tuition: "See details",
  accommodation: "Not specified",
  monthlyStipend: "Not specified",
  medicalInsurance: "Not specified",
};

export function serializeScholarship(s: Scholarship): ScholarshipDTO {
  return {
    id: s.id,
    universityId: s.universityId,
    name: s.name,
    type: s.type as ScholarshipType,
    degreeLevel: s.degreeLevel as DegreeLevel,
    coverage: safeParseJson<ScholarshipCoverage>(s.coverage, DEFAULT_COVERAGE),
    applicationFee: s.applicationFee,
    paymentMethods: s.paymentMethods,
    status: s.status as ScholarshipStatus,
    openDate: s.openDate ? s.openDate.toISOString() : null,
    deadlineDate: s.deadlineDate ? s.deadlineDate.toISOString() : null,
    intakeTerm: s.intakeTerm,
    requirements: safeParseJson<string[]>(s.requirements, []),
    fields: safeParseJson<StudyField[]>(s.fields, []),
    formLinks: safeParseJson<FormLink[]>(s.formLinks, []),
    applicationDetails: s.applicationDetails,
    confidenceScore: s.confidenceScore,
    sourceUrl: s.sourceUrl,
    updatedAt: s.updatedAt.toISOString(),
  };
}

export function serializeUniversity(
  u: University & { scholarships: Scholarship[] }
): UniversityDTO {
  return {
    id: u.id,
    nameEn: u.nameEn,
    nameZh: u.nameZh,
    region: u.region as Region,
    city: u.city,
    province: u.province,
    latitude: u.latitude,
    longitude: u.longitude,
    campusImageUrl: u.campusImageUrl,
    officialWebsite: u.officialWebsite,
    admissionsUrl: u.admissionsUrl,
    portalUrl: u.portalUrl,
    lastScrapedAt: u.lastScrapedAt ? u.lastScrapedAt.toISOString() : null,
    scrapeStatus: u.scrapeStatus as ScrapeStatus,
    scrapeError: u.scrapeError,
    scholarships: u.scholarships.map(serializeScholarship),
  };
}
