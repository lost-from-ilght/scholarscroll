export interface DiscoveredCscUniversity {
  nameEn: string;
  province: string;
  admissionsUrl: string;
  officialWebsite: string;
}

const WIKI_API = "https://en.wikipedia.org/w/api.php";

const NOISE_PATTERN =
  /^(Types of|List of|Ministry of|Project |CUAA |University |Chinese |Double First|985 |211 |C9 League)/i;

function normalizeUniName(name: string): string {
  return name
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

async function fetchOfficialEduCnUrl(wikiTitle: string): Promise<string | null> {
  try {
    const url = `${WIKI_API}?action=query&titles=${encodeURIComponent(
      wikiTitle
    )}&prop=extlinks&ellimit=20&format=json&origin=*`;
    const res = await fetch(url, {
      headers: { "User-Agent": "ScholarScroll/1.0" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<string, { extlinks?: Array<{ "*"?: string }> }>;
      };
    };
    const pages = Object.values(data.query?.pages ?? {});
    for (const p of pages) {
      for (const link of p.extlinks ?? []) {
        const href = link["*"];
        if (href && /^https?:\/\/[^/]*\.edu\.cn(\/|$)/i.test(href)) {
          return href;
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function discoverChineseUniversities(
  existingNames: string[],
  batchLimit = 15
): Promise<{
  totalPool: number;
  selected: DiscoveredCscUniversity[];
}> {
  const existingNormalized = new Set(existingNames.map(normalizeUniName));

  // Query Wikipedia's Double First-Class Construction + List of universities in China
  const pagesToFetch = [
    "Double_First-Class_Construction",
    "List_of_universities_in_China",
  ];

  const allTitles: string[] = [];
  const seenNormalized = new Set<string>();

  for (const page of pagesToFetch) {
    try {
      const res = await fetch(
        `${WIKI_API}?action=parse&page=${page}&prop=links&format=json&origin=*`,
        {
          headers: { "User-Agent": "ScholarScroll/1.0" },
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!res.ok) continue;
      const data = (await res.json()) as {
        parse?: { links?: Array<{ ns: number; "*": string }> };
      };
      for (const l of data.parse?.links ?? []) {
        if (l.ns !== 0) continue;
        const title = l["*"].trim();
        if (title.length < 5 || title.length > 90) continue;
        if (!/(University|Institute|College|Academy)/i.test(title)) continue;
        if (NOISE_PATTERN.test(title)) continue;
        const norm = normalizeUniName(title);
        if (seenNormalized.has(norm)) continue;
        seenNormalized.add(norm);
        allTitles.push(title);
      }
    } catch {
      // continue to next source
    }
  }

  const freshTitles = allTitles.filter(
    (t) => !existingNormalized.has(normalizeUniName(t))
  );
  const chosen = freshTitles.slice(0, batchLimit);

  const eduUrls = await Promise.allSettled(
    chosen.map((title) => fetchOfficialEduCnUrl(title))
  );

  const selected: DiscoveredCscUniversity[] = chosen.map((title, idx) => {
    const res = eduUrls[idx];
    const eduUrl = res.status === "fulfilled" ? res.value : null;
    const fallbackWiki = `https://en.wikipedia.org/wiki/${encodeURIComponent(
      title.replace(/\s+/g, "_")
    )}`;
    return {
      nameEn: title,
      province: "Mainland China",
      officialWebsite: eduUrl ?? fallbackWiki,
      admissionsUrl: eduUrl ?? fallbackWiki,
    };
  });

  return {
    totalPool: allTitles.length,
    selected,
  };
}
