export type Region = "MAINLAND_CHINA" | "HONG_KONG" | "TAIWAN";

export type ScrapeStatus = "IDLE" | "SCRAPING" | "SUCCESS" | "FAILED";

export type ScholarshipType =
  | "CSC"
  | "PROVINCIAL"
  | "UNIVERSITY"
  | "HK_UGC"
  | "TAIWAN_MOE"
  | "OTHER";

export type DegreeLevel = "BACHELOR" | "MASTER" | "PHD" | "ALL";

export type ScholarshipStatus = "OPEN" | "UPCOMING" | "CLOSED" | "UNKNOWN";

export type StudyField =
  | "CS"
  | "SWE"
  | "AI"
  | "ML"
  | "BIG_DATA"
  | "IT"
  | "ROBOTICS"
  | "E_COMMERCE"
  | "MARKETING"
  | "BUSINESS"
  | "ENGINEERING"
  | "MEDICINE";

export const FIELD_LABELS: Record<StudyField, string> = {
  CS: "Computer Science (CS)",
  SWE: "Software Engineering (SWE)",
  AI: "Artificial Intelligence (AI)",
  ML: "Machine Learning (ML)",
  BIG_DATA: "Big Data & Analytics",
  IT: "Information Technology (IT)",
  ROBOTICS: "Robotics & Automation",
  E_COMMERCE: "E-Commerce",
  MARKETING: "Marketing",
  BUSINESS: "Business & Management",
  ENGINEERING: "Engineering",
  MEDICINE: "Medicine & Life Sciences",
};

export interface ScholarshipCoverage {
  tuition: string;
  accommodation: string;
  monthlyStipend: string;
  medicalInsurance: string;
}

export interface FormLink {
  label: string;
  url: string;
}

export interface ScholarshipDTO {
  id: string;
  universityId: string;
  name: string;
  type: ScholarshipType;
  degreeLevel: DegreeLevel;
  coverage: ScholarshipCoverage;
  applicationFee: string | null;
  paymentMethods: string | null;
  status: ScholarshipStatus;
  openDate: string | null;
  deadlineDate: string | null;
  intakeTerm: string | null;
  requirements: string[];
  fields: StudyField[];
  formLinks: FormLink[];
  applicationDetails: string | null;
  confidenceScore: number;
  sourceUrl: string | null;
  updatedAt: string;
}

export interface UniversityDTO {
  id: string;
  nameEn: string;
  nameZh: string;
  region: Region;
  city: string;
  province: string;
  latitude: number | null;
  longitude: number | null;
  campusImageUrl: string | null;
  officialWebsite: string;
  admissionsUrl: string;
  portalUrl: string | null;
  lastScrapedAt: string | null;
  scrapeStatus: ScrapeStatus;
  scrapeError: string | null;
  scholarships: ScholarshipDTO[];
}

export function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const REGION_LABELS: Record<Region, { en: string; zh: string }> = {
  MAINLAND_CHINA: { en: "Mainland China", zh: "中国大陆" },
  HONG_KONG: { en: "Hong Kong", zh: "香港" },
  TAIWAN: { en: "Taiwan", zh: "台湾" },
};

export const TYPE_LABELS: Record<ScholarshipType, string> = {
  CSC: "CSC (Chinese Gov.)",
  PROVINCIAL: "Provincial / Municipal",
  UNIVERSITY: "University",
  HK_UGC: "HK UGC / RGC",
  TAIWAN_MOE: "Taiwan MOE",
  OTHER: "Other",
};

export const DEGREE_LABELS: Record<DegreeLevel, string> = {
  BACHELOR: "Bachelor",
  MASTER: "Master",
  PHD: "PhD",
  ALL: "All Degrees",
};

export const STATUS_LABELS: Record<ScholarshipStatus, string> = {
  OPEN: "Open",
  UPCOMING: "Upcoming",
  CLOSED: "Closed",
  UNKNOWN: "Unknown",
};
