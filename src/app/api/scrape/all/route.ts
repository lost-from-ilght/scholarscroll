import { NextResponse } from "next/server";
import { startBatchScrape } from "@/lib/scraper/batchQueue";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const status = await startBatchScrape();
    return NextResponse.json({ status }, { status: 202 });
  } catch (err) {
    console.error("POST /api/scrape/all error:", err);
    return NextResponse.json(
      { error: "Failed to start batch scrape" },
      { status: 500 }
    );
  }
}
