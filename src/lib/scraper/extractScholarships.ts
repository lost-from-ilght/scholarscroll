import { GoogleGenAI, Type } from "@google/genai";
import type { FetchedPageResult } from "./fetchPage";
import type {
  DegreeLevel,
  FormLink,
  ScholarshipCoverage,
  ScholarshipStatus,
  ScholarshipType,
  StudyField,
} from "../types";

export interface ExtractedScholarship {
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
}

export interface ExtractionResult {
  portalUrl: string | null;
  scholarships: ExtractedScholarship[];
}

export async function extractScholarshipsWithLLM(params: {
  universityNameEn: string;
  universityNameZh: string;
  region: string;
  pageData: FetchedPageResult;
}): Promise<ExtractionResult> {
  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "LLM_API_KEY is not configured in .env. Add a valid Gemini API key to extract scholarship data."
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const pdfSection = params.pageData.pdfTexts
    .map((p, idx) => `--- PDF ${idx + 1}: ${p.label} (${p.url}) ---\n${p.text}`)
    .join("\n\n");

  const linksSection = params.pageData.candidateLinks
    .slice(0, 35)
    .map((l) => `- ${l.label}: ${l.url}`)
    .join("\n");

  const todayIso = new Date().toISOString().split("T")[0];

  const prompt = `You are a meticulous academic admissions analyst extracting international student scholarship data for ${params.universityNameEn} (${params.universityNameZh}, region: ${params.region}).
Today's date is ${todayIso}.

Analyze the scraped admissions webpage text, linked PDF brochure text, and candidate links below.
Extract ALL distinct scholarships or fellowships available to international students.

Rules:
1. Only extract facts grounded in the provided text. If a field is unknown, use null or "Not specified".
2. For status, compare openDate and deadlineDate against today (${todayIso}):
   - OPEN if currently accepting applications
   - UPCOMING if openDate is in the future
   - CLOSED if deadlineDate has passed
   - UNKNOWN if dates are missing
3. Format openDate and deadlineDate as ISO 8601 date strings (YYYY-MM-DD) or null.
4. confidenceScore (0-100): reflect how complete and unambiguous the source text is for each scholarship.
5. applicationDetails: concise markdown bullet/numbered summary of application steps.

Source URL: ${params.pageData.url}
Page Title: ${params.pageData.pageTitle}

=== WEBPAGE TEXT ===
${params.pageData.cleanedText}

=== LINKED PDF BROCHURES ===
${pdfSection || "None found"}

=== CANDIDATE LINKS ===
${linksSection || "None found"}`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          portalUrl: { type: Type.STRING, nullable: true },
          scholarships: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                type: {
                  type: Type.STRING,
                  enum: ["CSC", "PROVINCIAL", "UNIVERSITY", "HK_UGC", "TAIWAN_MOE", "OTHER"],
                },
                degreeLevel: {
                  type: Type.STRING,
                  enum: ["BACHELOR", "MASTER", "PHD", "ALL"],
                },
                coverage: {
                  type: Type.OBJECT,
                  properties: {
                    tuition: { type: Type.STRING },
                    accommodation: { type: Type.STRING },
                    monthlyStipend: { type: Type.STRING },
                    medicalInsurance: { type: Type.STRING },
                  },
                  required: ["tuition", "accommodation", "monthlyStipend", "medicalInsurance"],
                },
                applicationFee: { type: Type.STRING, nullable: true },
                paymentMethods: { type: Type.STRING, nullable: true },
                status: {
                  type: Type.STRING,
                  enum: ["OPEN", "UPCOMING", "CLOSED", "UNKNOWN"],
                },
                openDate: { type: Type.STRING, nullable: true },
                deadlineDate: { type: Type.STRING, nullable: true },
                intakeTerm: { type: Type.STRING, nullable: true },
                requirements: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                fields: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.STRING,
                    enum: [
                      "CS",
                      "SWE",
                      "AI",
                      "ML",
                      "BIG_DATA",
                      "IT",
                      "ROBOTICS",
                      "E_COMMERCE",
                      "MARKETING",
                      "BUSINESS",
                      "ENGINEERING",
                      "MEDICINE",
                    ],
                  },
                },
                formLinks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      url: { type: Type.STRING },
                    },
                    required: ["label", "url"],
                  },
                },
                applicationDetails: { type: Type.STRING, nullable: true },
                confidenceScore: { type: Type.INTEGER },
              },
              required: [
                "name",
                "type",
                "degreeLevel",
                "coverage",
                "status",
                "requirements",
                "formLinks",
                "confidenceScore",
              ],
            },
          },
        },
        required: ["scholarships"],
      },
    },
  });

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Empty response from LLM extraction.");
  }

  const parsed = JSON.parse(rawText) as ExtractionResult;
  return {
    portalUrl: parsed.portalUrl ?? null,
    scholarships: Array.isArray(parsed.scholarships) ? parsed.scholarships : [],
  };
}
