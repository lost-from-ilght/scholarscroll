import { chromium } from "playwright";

export interface FetchedPageResult {
  url: string;
  pageTitle: string;
  cleanedText: string;
  pdfTexts: { label: string; url: string; text: string }[];
  candidateLinks: { label: string; url: string }[];
}

const PDF_KEYWORDS = [
  "admission",
  "scholarship",
  "brochure",
  "guide",
  "prospectus",
  "fellowship",
  "international",
  "2026",
  "2027",
  "招生",
  "奖学金",
  "简章",
  "指南",
];

async function extractPdfText(url: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      },
    });
    clearTimeout(timer);

    if (!res.ok) return "";
    const contentLength = Number(res.headers.get("content-length") || "0");
    if (contentLength > 10 * 1024 * 1024) return "";

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Dynamic import to avoid bundling issues in Next.js
    const pdfParseModule = await import("pdf-parse");
    const pdfParse =
      (pdfParseModule as unknown as { default?: (buf: Buffer) => Promise<{ text: string }> })
        .default ?? (pdfParseModule as unknown as (buf: Buffer) => Promise<{ text: string }>);

    const parsed = await pdfParse(buffer);
    return (parsed.text || "").replace(/\s+/g, " ").trim().slice(0, 12000);
  } catch {
    return "";
  }
}

export async function fetchUniversityPage(url: string): Promise<FetchedPageResult> {
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    });
    const page = await context.newPage();

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    try {
      await page.waitForLoadState("networkidle", { timeout: 8000 });
    } catch {
      // Proceed if long-polling or analytics keep network busy
    }

    const extracted = await page.evaluate(() => {
      const pageTitle = document.title || "";

      // Collect links before stripping nav/footer so portal/form links aren't lost
      const rawLinks = Array.from(document.querySelectorAll("a[href]"))
        .map((a) => ({
          label: (a.textContent || "").replace(/\s+/g, " ").trim(),
          url: (a as HTMLAnchorElement).href,
        }))
        .filter((l) => l.url.startsWith("http") && l.label.length > 1);

      // Clone body and strip boilerplate
      const clone = document.body.cloneNode(true) as HTMLElement;
      const selectorsToRemove = [
        "nav",
        "footer",
        "header",
        "script",
        "style",
        "noscript",
        "svg",
        "iframe",
        ".navbar",
        ".footer",
        ".cookie-banner",
      ];
      for (const sel of selectorsToRemove) {
        clone.querySelectorAll(sel).forEach((el) => el.remove());
      }

      const cleanedText = (clone.innerText || clone.textContent || "")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim()
        .slice(0, 24000);

      return { pageTitle, cleanedText, rawLinks };
    });

    // Deduplicate candidate links
    const seenUrls = new Set<string>();
    const candidateLinks: { label: string; url: string }[] = [];
    for (const link of extracted.rawLinks) {
      if (!seenUrls.has(link.url)) {
        seenUrls.add(link.url);
        candidateLinks.push(link);
      }
    }

    // Identify relevant PDF brochures
    const pdfCandidates = candidateLinks
      .filter((l) => /\.pdf(\?|$)/i.test(l.url))
      .sort((a, b) => {
        const aScore = PDF_KEYWORDS.filter(
          (kw) => a.label.toLowerCase().includes(kw) || a.url.toLowerCase().includes(kw)
        ).length;
        const bScore = PDF_KEYWORDS.filter(
          (kw) => b.label.toLowerCase().includes(kw) || b.url.toLowerCase().includes(kw)
        ).length;
        return bScore - aScore;
      })
      .slice(0, 2);

    const pdfTexts: { label: string; url: string; text: string }[] = [];
    for (const pdf of pdfCandidates) {
      const text = await extractPdfText(pdf.url);
      if (text) {
        pdfTexts.push({ label: pdf.label, url: pdf.url, text });
      }
    }

    return {
      url,
      pageTitle: extracted.pageTitle,
      cleanedText: extracted.cleanedText,
      pdfTexts,
      candidateLinks: candidateLinks.slice(0, 60),
    };
  } finally {
    await browser.close();
  }
}
