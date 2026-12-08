"use client";

import React from "react";
import { Plus, RefreshCw } from "lucide-react";
import type { Region } from "@/lib/types";
import type { BatchScrapeStatus } from "@/lib/scraper/batchQueue";

interface NavbarProps {
  activeRegion: Region | "ALL";
  onRegionChange: (region: Region | "ALL") => void;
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
  activeRegion,
  onRegionChange,
  onOpenAddModal,
  onSyncAll,
  batchStatus,
  regionCounts,
}: NavbarProps) {
  const isSyncing = Boolean(batchStatus?.isRunning);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-[#F7F5F0]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
          {/* Brand Title */}
          <div className="flex items-center gap-3">
            <div className="seal-stamp flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] font-serif-sc text-sm font-bold leading-none">
              奖志
            </div>
            <div>
              <h1 className="font-serif-sc text-xl font-semibold tracking-tight text-[#1C1B19]">
                奖学金志 <span className="font-sans text-sm font-normal text-[#6B665E]">· ScholarScroll</span>
              </h1>
              <p className="text-xs text-[#6B665E]">
                Greater China International Scholarship Registry
              </p>
            </div>
          </div>

          {/* Region Tabs */}
          <nav className="flex flex-wrap items-center gap-1 rounded-md border border-[#E5E0D5] bg-[#FDFCF9] p-1">
            {REGION_TABS.map((tab) => {
              const active = activeRegion === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onRegionChange(tab.key)}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#B83B2A] text-[#FDFCF9]"
                      : "text-[#6B665E] hover:text-[#1C1B19]"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`ml-1.5 tabular-nums ${
                      active ? "text-[#FDFCF9]/80" : "text-[#6B665E]/70"
                    }`}
                  >
                    {regionCounts[tab.key] ?? 0}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-1.5 rounded border border-[#E5E0D5] bg-[#FDFCF9] px-3 py-1.5 text-xs font-medium text-[#1C1B19] transition-colors hover:border-[#1C1B19]/40 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add University
            </button>

            <button
              type="button"
              onClick={onSyncAll}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded bg-[#B83B2A] px-3.5 py-1.5 text-xs font-medium text-[#FDFCF9] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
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
          <div className="border-t border-[#E5E0D5] py-2 text-xs text-[#6B665E] flex items-center justify-between">
            <span>
              Scraping:{" "}
              <strong className="font-medium text-[#1C1B19]">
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
