"use client";

import React from "react";
import { Bookmark, Plus, RefreshCw } from "lucide-react";
import type { Region } from "@/lib/types";
import type { BatchScrapeStatus } from "@/lib/scraper/batchQueue";
import { ThemeToggle } from "./ThemeToggle";

interface NavbarProps {
  selectedRegions: Region[];
  onToggleRegion: (region: Region | "ALL") => void;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedCount: number;
  onOpenAddModal: () => void;
  onSyncAll: () => void;
  batchStatus: BatchScrapeStatus | null;
  regionCounts: Record<Region | "ALL", number>;
}

const REGION_TABS: { key: Region | "ALL"; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "MAINLAND_CHINA", label: "Mainland China" },
  { key: "HONG_KONG", label: "Hong Kong" },
  { key: "TAIWAN", label: "Taiwan" },
];

export function Navbar({
  selectedRegions,
  onToggleRegion,
  showSavedOnly,
  onToggleSavedOnly,
  savedCount,
  onOpenAddModal,
  onSyncAll,
  batchStatus,
  regionCounts,
}: NavbarProps) {
  const isSyncing = Boolean(batchStatus?.isRunning);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/88 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-3.5 md:flex-row md:items-center md:justify-between">
          {/* Brand Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="seal-stamp flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] font-serif-sc text-sm font-bold leading-none">
                奖志
              </div>
              <div>
                <h1 className="font-serif-sc text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-ink)]">
                  奖学金志{" "}
                  <span className="font-sans text-xs sm:text-sm font-normal text-[var(--text-stone)]">
                    · ScholarScroll
                  </span>
                </h1>
                <p className="text-[11px] text-[var(--text-stone)]">
                  Greater China International Scholarship Registry
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
            </div>
          </div>

          {/* Multi-Select Region Tabs */}
          <nav
            aria-label="Region filter"
            className="flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
          >
            {REGION_TABS.map((tab) => {
              const active =
                tab.key === "ALL"
                  ? selectedRegions.length === 0
                  : selectedRegions.includes(tab.key);
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onToggleRegion(tab.key)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--accent-cinnabar)] text-[#FCFBF7]"
                      : "text-[var(--text-stone)] hover:text-[var(--text-ink)] hover:bg-[var(--bg-elevated)]/60"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`ml-1.5 tabular-nums text-[11px] ${
                      active ? "text-[#FCFBF7]/80" : "text-[var(--text-stone)]/70"
                    }`}
                  >
                    {regionCounts[tab.key] ?? 0}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden md:block">
              <ThemeToggle />
            </div>

            <button
              type="button"
              onClick={onToggleSavedOnly}
              aria-pressed={showSavedOnly}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showSavedOnly
                  ? "border-[var(--accent-cinnabar)] bg-[var(--accent-cinnabar-soft)] text-[var(--accent-cinnabar)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-ink)] hover:border-[var(--border-strong)]"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${showSavedOnly ? "fill-current" : ""}`}
              />
              Saved
              <span className="tabular-nums text-[11px] opacity-80">
                ({savedCount})
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add University
            </button>

            <button
              type="button"
              onClick={onSyncAll}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded bg-[var(--accent-cinnabar)] px-3.5 py-1.5 text-xs font-medium text-[#FCFBF7] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing && batchStatus
                ? `Syncing ${batchStatus.completed}/${batchStatus.total}`
                : "Sync All"}
            </button>
          </div>
        </div>

        {/* Live Batch Progress Strip */}
        {isSyncing && batchStatus && (
          <div className="border-t border-[var(--border-hairline)] py-2 text-xs text-[var(--text-stone)] flex items-center justify-between">
            <span>
              Scraping:{" "}
              <strong className="font-medium text-[var(--text-ink)]">
                {batchStatus.currentUniversityName || "Preparing queue..."}
              </strong>
            </span>
            <span className="tabular-nums">
              {batchStatus.completed} of {batchStatus.total} completed
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
