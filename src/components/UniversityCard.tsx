"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, AlertCircle, Bookmark } from "lucide-react";
import {
  REGION_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type ScholarshipDTO,
  type UniversityDTO,
} from "@/lib/types";
import { useSavedUniversities } from "@/lib/savedStore";
import { TimelineBar } from "./TimelineBar";

interface UniversityCardProps {
  university: UniversityDTO;
}

function hasFullScholarship(scholarships: ScholarshipDTO[]): boolean {
  return scholarships.some((s) => {
    const t = (s.coverage.tuition || "").toLowerCase();
    return t.includes("100%") || t.includes("full");
  });
}

function pickPrimaryScholarship(scholarships: ScholarshipDTO[]): ScholarshipDTO | null {
  if (scholarships.length === 0) return null;
  const open = scholarships.find((s) => s.status === "OPEN");
  if (open) return open;
  const upcoming = scholarships.find((s) => s.status === "UPCOMING");
  return upcoming ?? scholarships[0];
}

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "OPEN":
      return "border-[var(--status-celadon)]/35 bg-[var(--status-celadon-soft)] text-[var(--status-celadon)]";
    case "UPCOMING":
      return "border-[var(--status-ochre)]/35 bg-[var(--status-ochre-soft)] text-[var(--status-ochre)]";
    case "CLOSED":
      return "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-stone)]";
    default:
      return "border-[var(--border-hairline)] bg-[var(--bg-page)] text-[var(--text-stone)]";
  }
}

export function UniversityCard({ university }: UniversityCardProps) {
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const { isSaved, toggleSaved } = useSavedUniversities();
  const saved = isSaved(university.id);
  const primary = pickPrimaryScholarship(university.scholarships);
  const isFull = hasFullScholarship(university.scholarships);
  const regionLabel = REGION_LABELS[university.region]?.en ?? university.region;

  useEffect(() => {
    setImgError(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setImgError(true);
    }
  }, [university.campusImageUrl]);

  return (
    <Link
      href={`/university/${university.id}`}
      className="group flex flex-col overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] transition-all duration-200 hover:border-[var(--accent-cinnabar)]/60 hover:-translate-y-0.5"
    >
      {/* Campus Photo Header */}
      <div className="relative h-36 w-full overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
        {university.campusImageUrl && !imgError ? (
          <img
            ref={imgRef}
            src={university.campusImageUrl}
            alt={university.nameEn}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover grayscale-[22%] sepia-[12%] contrast-[0.97] transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-[var(--bg-elevated)] px-4 text-center">
            <div
              className="pointer-events-none absolute inset-2 rounded-[2px] border border-[var(--border-strong)]/40"
              aria-hidden="true"
            />
            <span className="font-serif-sc text-xl tracking-widest text-[var(--text-ink)]/45">
              {university.nameZh}
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-widest text-[var(--text-stone)]">
              {university.city}
            </span>
          </div>
        )}

        {/* Subtle gradient for readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Save / Bookmark Button (Top Left) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSaved(university.id);
          }}
          aria-label={saved ? "Remove from saved list" : "Save university"}
          title={saved ? "Saved" : "Save university"}
          className={`absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-[2px] border backdrop-blur-sm transition-colors cursor-pointer ${
            saved
              ? "border-[var(--accent-cinnabar)] bg-[var(--accent-cinnabar)] text-[#FCFBF7]"
              : "border-[var(--border-hairline)] bg-[var(--seal-bg)] text-[var(--text-stone)] hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)]"
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
        </button>

        {/* City / Region Tag */}
        <div className="absolute bottom-2.5 left-3 flex items-center gap-1 rounded-[2px] bg-[var(--seal-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-ink)] border border-[var(--border-hairline)] backdrop-blur-sm">
          <MapPin className="h-3 w-3 text-[var(--accent-cinnabar)]" />
          <span>
            {university.city} · {regionLabel}
          </span>
        </div>

        {/* Square Red Seal-Stamp Badge (印章) for Full Scholarship */}
        {isFull && (
          <div
            title="Full Scholarship Available"
            className="seal-stamp absolute right-3 top-3 flex h-10 w-10 flex-col items-center justify-center rounded-[2px] font-serif-sc text-[11px] font-bold leading-tight backdrop-blur-sm"
          >
            <span>全奖</span>
            <span className="font-sans text-[8px] font-semibold uppercase tracking-tighter">
              FULL
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif-sc text-base font-semibold leading-snug text-[var(--text-ink)] group-hover:text-[var(--accent-cinnabar)] transition-colors">
                {university.nameZh}
              </h2>
              <p className="text-xs text-[var(--text-stone)] line-clamp-1">
                {university.nameEn}
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-stone)] opacity-0 transition-opacity group-hover:opacity-100 group-hover:text-[var(--accent-cinnabar)]" />
          </div>

          {/* Primary Scholarship Summary */}
          {primary ? (
            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--text-ink)] line-clamp-1">
                  {primary.name}
                </span>
                <span
                  className={`shrink-0 rounded-[2px] border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide ${getStatusBadgeClasses(
                    primary.status
                  )}`}
                >
                  {STATUS_LABELS[primary.status]}
                </span>
              </div>

              <TimelineBar
                openDate={primary.openDate}
                deadlineDate={primary.deadlineDate}
                status={primary.status}
              />

              {primary.fields.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {primary.fields.slice(0, 4).map((f) => (
                    <span
                      key={f}
                      className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-1.5 py-0.5 text-[10px] text-[var(--text-stone)]"
                    >
                      {f.replace("_", "-")}
                    </span>
                  ))}
                  {primary.fields.length > 4 && (
                    <span className="text-[10px] text-[var(--text-stone)]/80 px-1 py-0.5">
                      +{primary.fields.length - 4}
                    </span>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded border border-dashed border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-2.5 text-xs text-[var(--text-stone)] flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5 text-[var(--status-ochre)]" />
              <span>No scholarships extracted yet.</span>
            </div>
          )}
        </div>

        {/* Quick Stats Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-stone)]">
          <div className="flex items-center gap-1.5">
            <span className="uppercase tracking-wider text-[10px]">Fee:</span>
            <span className="font-medium text-[var(--text-ink)] tabular-nums">
              {primary?.applicationFee || "N/A"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-[var(--text-stone)] tabular-nums">
              {university.lastScrapedAt
                ? `Synced ${new Date(university.lastScrapedAt).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", timeZone: "UTC" }
                  )}`
                : "Not synced"}
            </span>
            <span className="rounded bg-[var(--bg-page)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-ink)] border border-[var(--border-hairline)]">
              {primary ? TYPE_LABELS[primary.type] : "Pending"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
