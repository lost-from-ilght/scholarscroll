"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  Bookmark,
  CheckSquare,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  RefreshCw,
  Clock,
  CreditCard,
  GraduationCap,
} from "lucide-react";
import {
  DEGREE_LABELS,
  REGION_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type ScholarshipDTO,
  type UniversityDTO,
} from "@/lib/types";
import { useSavedUniversities } from "@/lib/savedStore";
import { TimelineBar } from "./TimelineBar";
import { ThemeToggle } from "./ThemeToggle";

interface UniversityDetailClientProps {
  initialUniversity: UniversityDTO;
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

function formatDateTime(iso: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Never";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function ScholarshipPanel({ scholarship }: { scholarship: ScholarshipDTO }) {
  const isLowConfidence = scholarship.confidenceScore < 70;

  return (
    <article className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-ink)]">
              {TYPE_LABELS[scholarship.type]}
            </span>
            <span className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] text-[var(--text-stone)]">
              <GraduationCap className="h-3 w-3" />
              {DEGREE_LABELS[scholarship.degreeLevel]}
            </span>
            {scholarship.intakeTerm && (
              <span className="text-[11px] text-[var(--text-stone)]">
                Intake:{" "}
                <strong className="text-[var(--text-ink)]">
                  {scholarship.intakeTerm}
                </strong>
              </span>
            )}
          </div>
          <h3 className="font-serif-sc text-lg font-semibold text-[var(--text-ink)]">
            {scholarship.name}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLowConfidence && (
            <span
              title="Low LLM extraction confidence — verify against official source"
              className="inline-flex items-center gap-1 rounded-[2px] border border-[var(--status-ochre)]/40 bg-[var(--status-ochre-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-ochre)]"
            >
              <AlertTriangle className="h-3 w-3" />
              Review ({scholarship.confidenceScore}%)
            </span>
          )}
          <span
            className={`rounded-[2px] border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${getStatusBadgeClasses(
              scholarship.status
            )}`}
          >
            {STATUS_LABELS[scholarship.status]}
          </span>
        </div>
      </div>

      {/* Application Window Timeline */}
      <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 p-3.5">
        <TimelineBar
          openDate={scholarship.openDate}
          deadlineDate={scholarship.deadlineDate}
          status={scholarship.status}
        />
      </div>

      {/* Fields of Study */}
      {scholarship.fields.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-stone)] mr-1">
            Fields:
          </span>
          {scholarship.fields.map((f) => (
            <span
              key={f}
              className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2 py-0.5 text-[11px] text-[var(--text-ink)]"
            >
              {f.replace("_", "-")}
            </span>
          ))}
        </div>
      )}

      {/* Coverage Grid */}
      <div>
        <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
          Funding Coverage
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/45 p-3">
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-stone)]">
              Tuition
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--text-ink)]">
              {scholarship.coverage.tuition}
            </div>
          </div>
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/45 p-3">
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-stone)]">
              Accommodation
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--text-ink)]">
              {scholarship.coverage.accommodation}
            </div>
          </div>
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/45 p-3">
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-stone)]">
              Monthly Stipend
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--text-ink)]">
              {scholarship.coverage.monthlyStipend}
            </div>
          </div>
          <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/45 p-3">
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-stone)]">
              Medical Insurance
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--text-ink)]">
              {scholarship.coverage.medicalInsurance}
            </div>
          </div>
        </div>
      </div>

      {/* Fee & Payment Methods */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/45 p-3 flex items-start gap-2.5">
          <CreditCard className="h-4 w-4 text-[var(--accent-cinnabar)] shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--text-stone)]">
              Application Fee
            </div>
            <div className="mt-0.5 text-xs font-medium text-[var(--text-ink)]">
              {scholarship.applicationFee || "Not specified"}
            </div>
            {scholarship.paymentMethods && (
              <div className="mt-1 text-[11px] text-[var(--text-stone)]">
                Accepted: {scholarship.paymentMethods}
              </div>
            )}
          </div>
        </div>

        {/* Form Links */}
        <div className="rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/45 p-3">
          <div className="text-[10px] uppercase tracking-wider text-[var(--text-stone)] mb-1.5">
            Official Portals & Forms
          </div>
          {scholarship.formLinks.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {scholarship.formLinks.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-cinnabar)] hover:border-[var(--accent-cinnabar)]"
                >
                  <FileText className="h-3 w-3" />
                  {link.label}
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              ))}
            </div>
          ) : (
            <span className="text-xs text-[var(--text-stone)]">
              No direct form links extracted.
            </span>
          )}
        </div>
      </div>

      {/* Requirements & Steps */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
            Required Documents
          </h4>
          {scholarship.requirements.length > 0 ? (
            <ul className="space-y-1.5">
              {scholarship.requirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[var(--text-ink)]">
                  <CheckSquare className="h-3.5 w-3.5 text-[var(--status-celadon)] shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[var(--text-stone)]">
              No document checklist extracted.
            </p>
          )}
        </div>

        <div>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
            Application Steps
          </h4>
          {scholarship.applicationDetails ? (
            <div className="whitespace-pre-line rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/50 p-3 text-xs leading-relaxed text-[var(--text-ink)]">
              {scholarship.applicationDetails}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-stone)]">
              No application steps extracted.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export function UniversityDetailClient({
  initialUniversity,
}: UniversityDetailClientProps) {
  const [university, setUniversity] = useState<UniversityDTO>(initialUniversity);
  const [scraping, setScraping] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [backHref, setBackHref] = useState("/");
  const imgRef = useRef<HTMLImageElement>(null);
  const { isSaved, toggleSaved } = useSavedUniversities();
  const saved = isSaved(university.id);

  useEffect(() => {
    setImgError(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setImgError(true);
    }
  }, [university.campusImageUrl]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("scholarscroll-filters");
      if (saved) setBackHref(`/${saved}`);
    } catch {
      // ignore
    }
  }, []);

  async function handleRescrape() {
    setScraping(true);
    try {
      const res = await fetch(`/api/scrape/university/${university.id}`, {
        method: "POST",
      });
      if (res.ok) {
        const data = (await res.json()) as { university: UniversityDTO };
        setUniversity(data.university);
      }
    } finally {
      setScraping(false);
    }
  }

  const regionLabel = REGION_LABELS[university.region]?.en ?? university.region;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/88 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-stone)] hover:text-[var(--text-ink)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to ScholarScroll
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[var(--text-stone)]">
              <Clock className="h-3 w-3" />
              Last verified: {formatDateTime(university.lastScrapedAt)}
            </span>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => toggleSaved(university.id)}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                saved
                  ? "border-[var(--accent-cinnabar)] bg-[var(--accent-cinnabar-soft)] text-[var(--accent-cinnabar)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-ink)] hover:border-[var(--border-strong)]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
              {saved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              onClick={handleRescrape}
              disabled={scraping}
              className="inline-flex items-center gap-1.5 rounded bg-[var(--accent-cinnabar)] px-3.5 py-1.5 text-xs font-medium text-[#FCFBF7] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${scraping ? "animate-spin" : ""}`} />
              {scraping ? "Re-scraping..." : "Re-scrape Now"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
        {/* Campus Header Card */}
        <section className="overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="relative h-52 sm:h-64 w-full bg-[var(--bg-elevated)] border-b border-[var(--border-hairline)]">
            {university.campusImageUrl && !imgError ? (
              <img
                ref={imgRef}
                src={university.campusImageUrl}
                alt={university.nameEn}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover grayscale-[20%] sepia-[12%]"
              />
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center bg-[var(--bg-elevated)] px-6 text-center">
                <div
                  className="pointer-events-none absolute inset-3 rounded-[2px] border border-[var(--border-strong)]/40"
                  aria-hidden="true"
                />
                <span className="font-serif-sc text-3xl sm:text-4xl tracking-widest text-[var(--text-ink)]/35">
                  {university.nameZh}
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-col gap-1 text-[#FCFBF7]">
              <div className="flex items-center gap-2 text-xs text-[#FCFBF7]/90">
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {university.city}, {university.province} · {regionLabel}
                </span>
                {university.latitude !== null && university.longitude !== null && (
                  <span className="hidden sm:inline text-[#FCFBF7]/75 tabular-nums">
                    ({university.latitude.toFixed(3)}, {university.longitude.toFixed(3)})
                  </span>
                )}
              </div>
              <h1 className="font-serif-sc text-2xl sm:text-3xl font-semibold tracking-tight">
                {university.nameZh}
              </h1>
              <p className="text-sm text-[#FCFBF7]/90">{university.nameEn}</p>
            </div>
          </div>

          {/* Official Links Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={university.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--accent-cinnabar)]"
              >
                <Globe className="h-3.5 w-3.5 text-[var(--text-stone)]" />
                Official Website
                <ExternalLink className="h-3 w-3 text-[var(--text-stone)]" />
              </a>
              <a
                href={university.admissionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--accent-cinnabar)]"
              >
                Admissions Source
                <ExternalLink className="h-3 w-3 text-[var(--text-stone)]" />
              </a>
              {university.portalUrl && (
                <a
                  href={university.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-[var(--accent-cinnabar)]/40 bg-[var(--accent-cinnabar-soft)] px-3 py-1.5 text-xs font-medium text-[var(--accent-cinnabar)] hover:opacity-85"
                >
                  Application Portal
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="text-xs text-[var(--text-stone)]">
              {university.scholarships.length}{" "}
              {university.scholarships.length === 1 ? "scholarship" : "scholarships"} tracked
            </div>
          </div>
        </section>

        {/* Scrape Error Banner if any */}
        {university.scrapeStatus === "FAILED" && university.scrapeError && (
          <div className="rounded-md border border-[var(--accent-cinnabar)]/40 bg-[var(--accent-cinnabar-soft)] p-4 text-xs text-[var(--accent-cinnabar)] flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">Last scrape failed:</strong>{" "}
              {university.scrapeError}
            </div>
          </div>
        )}

        {/* Scholarships List */}
        <section className="space-y-4">
          <h2 className="font-serif-sc text-lg font-semibold text-[var(--text-ink)]">
            Available Scholarships · 奖学金项目
          </h2>

          {university.scholarships.length === 0 ? (
            <div className="rounded-md border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center text-xs text-[var(--text-stone)]">
              No scholarship records yet. Click <strong>Re-scrape Now</strong> to extract
              data from the admissions page.
            </div>
          ) : (
            <div className="space-y-5">
              {university.scholarships.map((s) => (
                <ScholarshipPanel key={s.id} scholarship={s} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
