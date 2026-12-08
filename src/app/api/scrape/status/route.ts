import { NextResponse } from "next/server";
import { getBatchStatus } from "@/lib/scraper/batchQueue";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ status: getBatchStatus() });
}
