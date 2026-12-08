export interface EnrichmentResult {
  campusImageUrl?: string;
  latitude?: number;
  longitude?: number;
}

function cleanWikiTitle(nameEn: string): string {
  // Strip parenthetical abbreviations like "(SUSTech)" for better Wikipedia hit rate
  return nameEn.replace(/\s*\([^)]*\)\s*/g, " ").trim();
}

export async function enrichUniversityLocation(nameEn: string): Promise<EnrichmentResult> {
  const result: EnrichmentResult = {};
  const queryTitle = cleanWikiTitle(nameEn);
  const candidates = [queryTitle];
  if (/^The\s+/i.test(queryTitle)) {
    candidates.push(queryTitle.replace(/^The\s+/i, ""));
  }

  // 1. Try Wikipedia REST API Summary (provides both campus image and coordinates)
  for (const candidate of candidates) {
    try {
      const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        candidate.replace(/\s+/g, "_")
      )}`;
      const res = await fetch(wikiUrl, {
        headers: { "User-Agent": "ScholarScroll/1.0 (Academic Scholarship Tracker)" },
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          originalimage?: { source?: string };
          thumbnail?: { source?: string };
          coordinates?: { lat?: number; lon?: number };
        };

        const chosen = data.thumbnail?.source || data.originalimage?.source;
        if (chosen && !/\.svg(\?|$)/i.test(chosen)) {
          result.campusImageUrl = chosen;
        }

        if (
          typeof data.coordinates?.lat === "number" &&
          typeof data.coordinates?.lon === "number"
        ) {
          result.latitude = data.coordinates.lat;
          result.longitude = data.coordinates.lon;
        }
        if (result.campusImageUrl) break;
      }
    } catch {
      // Non-fatal: continue to next candidate or Commons fallback
    }
  }

  // 2. Fallback to Wikimedia Commons search if campusImageUrl is still missing
  if (!result.campusImageUrl) {
    try {
      const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
        `${queryTitle} campus`
      )}&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url&iiurlwidth=1280&format=json&origin=*`;

      const res = await fetch(commonsUrl, {
        headers: { "User-Agent": "ScholarScroll/1.0 (Academic Scholarship Tracker)" },
        signal: AbortSignal.timeout(8000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          query?: {
            pages?: Record<
              string,
              { imageinfo?: Array<{ thumburl?: string; url?: string }> }
            >;
          };
        };
        const pages = Object.values(data.query?.pages ?? {});
        for (const page of pages) {
          const img = page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url;
          if (img && /\.(jpg|jpeg|png|webp)/i.test(img)) {
            result.campusImageUrl = img;
            break;
          }
        }
      }
    } catch {
      // Non-fatal
    }
  }

  return result;
}
