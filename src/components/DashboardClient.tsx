"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Compass, Loader2, PlusCircle } from "lucide-react";
import type {
  DegreeLevel,
  Region,
  ScholarshipStatus,
  ScholarshipType,
  StudyField,
  UniversityDTO,
} from "@/lib/types";
import type { BatchScrapeStatus } from "@/lib/scraper/batchQueue";
import { useSavedUniversities } from "@/lib/savedStore";
import { Navbar } from "./Navbar";
import { FilterBar } from "./FilterBar";
import { UniversityCard } from "./UniversityCard";
import { AddUniversityModal } from "./AddUniversityModal";

interface DashboardClientProps {
  initialUniversities: UniversityDTO[];
  initialRemainingInCatalog: number;
}

const STORAGE_KEY = "scholarscroll-filters";

function toggleInArray<T>(arr: T[], value: T): T[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

function parseListParam<T extends string>(params: URLSearchParams, key: string): T[] {
  const raw = params.get(key);
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean) as T[];
}

export function DashboardClient({
  initialUniversities,
  initialRemainingInCatalog,
}: DashboardClientProps) {
  const [universities, setUniversities] = useState<UniversityDTO[]>(initialUniversities);
  const [remainingInCatalog, setRemainingInCatalog] = useState(initialRemainingInCatalog);
  const [loadingMore, setLoadingMore] = useState(false);
  const [discoveringCsc, setDiscoveringCsc] = useState(false);
  const [discoverMsg, setDiscoverMsg] = useState<string | null>(null);

  const [selectedRegions, setSelectedRegions] = useState<Region[]>([]);
  const [search, setSearch] = useState("");
  const [statuses, setStatuses] = useState<ScholarshipStatus[]>([]);
  const [types, setTypes] = useState<ScholarshipType[]>([]);
  const [degrees, setDegrees] = useState<DegreeLevel[]>([]);
  const [fields, setFields] = useState<StudyField[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [filtersHydrated, setFiltersHydrated] = useState(false);

  const { savedIds } = useSavedUniversities();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [batchStatus, setBatchStatus] = useState<BatchScrapeStatus | null>(null);

  // Restore persisted filters from URL search params or sessionStorage on mount
  useEffect(() => {
    let queryStr = window.location.search;
    if (!queryStr) {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) queryStr = saved;
      } catch {
        // ignore
      }
    }

    if (queryStr) {
      const params = new URLSearchParams(queryStr);
      setSelectedRegions(parseListParam<Region>(params, "region"));
      setStatuses(parseListParam<ScholarshipStatus>(params, "status"));
      setTypes(parseListParam<ScholarshipType>(params, "type"));
      setDegrees(parseListParam<DegreeLevel>(params, "degree"));
      setFields(parseListParam<StudyField>(params, "field"));
      setSearch(params.get("q") ?? "");
      setShowSavedOnly(params.get("saved") === "1");
    }
    setFiltersHydrated(true);
  }, []);

  // Sync active filters to URL & sessionStorage whenever they change
  useEffect(() => {
    if (!filtersHydrated) return;

    const params = new URLSearchParams();
    if (selectedRegions.length > 0) params.set("region", selectedRegions.join(","));
    if (statuses.length > 0) params.set("status", statuses.join(","));
    if (types.length > 0) params.set("type", types.join(","));
    if (degrees.length > 0) params.set("degree", degrees.join(","));
    if (fields.length > 0) params.set("field", fields.join(","));
    if (search.trim()) params.set("q", search.trim());
    if (showSavedOnly) params.set("saved", "1");

    const qs = params.toString();
    const nextUrl = qs ? `?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);

    try {
      if (qs) {
        sessionStorage.setItem(STORAGE_KEY, `?${qs}`);
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [
    filtersHydrated,
    selectedRegions,
    statuses,
    types,
    degrees,
    fields,
    search,
    showSavedOnly,
  ]);

  async function refreshUniversities() {
    try {
      const res = await fetch("/api/universities");
      if (res.ok) {
        const data = (await res.json()) as { universities: UniversityDTO[] };
        setUniversities(data.universities);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (!batchStatus?.isRunning) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/scrape/status");
        if (res.ok) {
          const data = (await res.json()) as { status: BatchScrapeStatus };
          setBatchStatus(data.status);
          if (!data.status.isRunning) {
            await refreshUniversities();
          }
        }
      } catch {
        // ignore
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [batchStatus?.isRunning]);

  async function handleSyncAll() {
    try {
      const res = await fetch("/api/scrape/all", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { status: BatchScrapeStatus };
        setBatchStatus(data.status);
      }
    } catch {
      // ignore
    }
  }

  const regionCounts = useMemo(() => {
    const counts: Record<Region | "ALL", number> = {
      ALL: universities.length,
      MAINLAND_CHINA: 0,
      HONG_KONG: 0,
      TAIWAN: 0,
    };
    for (const u of universities) {
      counts[u.region] = (counts[u.region] ?? 0) + 1;
    }
    return counts;
  }, [universities]);

  const summaryStats = useMemo(() => {
    let totalScholarships = 0;
    let openNow = 0;
    let latestMs = 0;
    for (const u of universities) {
      totalScholarships += u.scholarships.length;
      openNow += u.scholarships.filter((s) => s.status === "OPEN").length;
      if (u.lastScrapedAt) {
        const t = new Date(u.lastScrapedAt).getTime();
        if (!Number.isNaN(t) && t > latestMs) latestMs = t;
      }
    }
    const lastSyncedLabel = latestMs
      ? new Date(latestMs).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        })
      : "Never";
    return { totalScholarships, openNow, lastSyncedLabel };
  }, [universities]);

  const hasAnyFilter =
    selectedRegions.length > 0 ||
    search.trim() !== "" ||
    statuses.length > 0 ||
    types.length > 0 ||
    degrees.length > 0 ||
    fields.length > 0 ||
    showSavedOnly;

  const filteredUniversities = useMemo(() => {
    const q = search.trim().toLowerCase();
    const hasScholarshipFilter =
      statuses.length > 0 || types.length > 0 || degrees.length > 0 || fields.length > 0;

    return universities
      .filter((u) => (showSavedOnly ? savedIds.includes(u.id) : true))
      .filter((u) =>
        selectedRegions.length === 0 ? true : selectedRegions.includes(u.region)
      )
      .filter((u) => {
        if (!q) return true;
        return (
          u.nameEn.toLowerCase().includes(q) ||
          u.nameZh.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q) ||
          u.province.toLowerCase().includes(q) ||
          u.scholarships.some((s) => s.name.toLowerCase().includes(q))
        );
      })
      .map((u) => {
        if (!hasScholarshipFilter) return u;
        const matchingScholarships = u.scholarships.filter((s) => {
          if (statuses.length > 0 && !statuses.includes(s.status)) return false;
          if (types.length > 0 && !types.includes(s.type)) return false;
          if (
            degrees.length > 0 &&
            s.degreeLevel !== "ALL" &&
            !degrees.includes(s.degreeLevel)
          ) {
            return false;
          }
          if (fields.length > 0 && !fields.some((f) => s.fields.includes(f))) {
            return false;
          }
          return true;
        });
        return { ...u, scholarships: matchingScholarships };
      })
      .filter((u) => {
        if (!hasScholarshipFilter) return true;
        return u.scholarships.length > 0;
      });
  }, [
    universities,
    selectedRegions,
    search,
    statuses,
    types,
    degrees,
    fields,
    showSavedOnly,
    savedIds,
  ]);

  function handleToggleRegion(region: Region | "ALL") {
    if (region === "ALL") {
      setSelectedRegions([]);
    } else {
      setSelectedRegions((prev) => toggleInArray(prev, region));
    }
  }

  function handleResetFilters() {
    setSelectedRegions([]);
    setSearch("");
    setStatuses([]);
    setTypes([]);
    setDegrees([]);
    setFields([]);
    setShowSavedOnly(false);
  }

  async function handleLoadMore() {
    setLoadingMore(true);
    try {
      const res = await fetch("/api/universities/load-more", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as {
          added: UniversityDTO[];
          remainingInCatalog: number;
        };
        if (data.added.length > 0) {
          setUniversities((prev) => [...prev, ...data.added]);
        }
        setRemainingInCatalog(data.remainingInCatalog);
      }
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleDiscoverCsc() {
    setDiscoveringCsc(true);
    setDiscoverMsg(null);
    try {
      const res = await fetch("/api/universities/discover-csc", { method: "POST" });
      const data = (await res.json()) as {
        added?: UniversityDTO[];
        message?: string;
        error?: string;
      };
      if (res.ok && data.added) {
        if (data.added.length > 0) {
          setUniversities((prev) => [...prev, ...data.added!]);
        }
        setDiscoverMsg(data.message || `Added ${data.added.length} universities.`);
      } else {
        setDiscoverMsg(data.error || "CampusChina discovery failed.");
      }
    } catch {
      setDiscoverMsg("Failed to reach CampusChina discovery endpoint.");
    } finally {
      setDiscoveringCsc(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        selectedRegions={selectedRegions}
        onToggleRegion={handleToggleRegion}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
        savedCount={savedIds.length}
        onOpenAddModal={() => setIsAddOpen(true)}
        onSyncAll={handleSyncAll}
        batchStatus={batchStatus}
        regionCounts={regionCounts}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-5">
        {/* Minimalist Xin Zhongshi Summary Banner */}
        <section className="relative overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]/85 px-5 py-4">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-5 select-none font-serif-sc text-8xl font-bold text-[var(--text-ink)]/[0.04]"
          >
            志
          </span>
          <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif-sc text-sm font-medium text-[var(--text-ink)]">
                海峡两岸暨港澳国际奖学金名录
              </p>
              <p className="text-xs text-[var(--text-stone)]">
                Select multiple regions, degrees, or study fields simultaneously — your filters persist across pages.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
              <div>
                <span className="text-[var(--text-stone)]">Universities: </span>
                <strong className="font-semibold text-[var(--text-ink)]">
                  {universities.length}
                </strong>
              </div>
              <div className="h-3 w-px bg-[var(--border-hairline)]" />
              <div>
                <span className="text-[var(--text-stone)]">Scholarships: </span>
                <strong className="font-semibold text-[var(--text-ink)]">
                  {summaryStats.totalScholarships}
                </strong>
              </div>
              <div className="h-3 w-px bg-[var(--border-hairline)]" />
              <div>
                <span className="text-[var(--text-stone)]">Open Now: </span>
                <strong className="font-semibold text-[var(--status-celadon)]">
                  {summaryStats.openNow}
                </strong>
              </div>
              <div className="h-3 w-px bg-[var(--border-hairline)]" />
              <div>
                <span className="text-[var(--text-stone)]">Last Synced: </span>
                <strong className="font-medium text-[var(--text-ink)]">
                  {summaryStats.lastSyncedLabel}
                </strong>
              </div>
            </div>
          </div>
        </section>

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          statuses={statuses}
          onToggleStatus={(v) => setStatuses((p) => toggleInArray(p, v))}
          types={types}
          onToggleType={(v) => setTypes((p) => toggleInArray(p, v))}
          degrees={degrees}
          onToggleDegree={(v) => setDegrees((p) => toggleInArray(p, v))}
          fields={fields}
          onToggleField={(v) => setFields((p) => toggleInArray(p, v))}
          totalShowing={filteredUniversities.length}
          onReset={handleResetFilters}
          hasAnyFilter={hasAnyFilter}
        />

        {filteredUniversities.length === 0 ? (
          <div className="rounded-md border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] py-16 text-center">
            <p className="font-serif-sc text-base text-[var(--text-ink)]">
              {showSavedOnly && savedIds.length === 0 ? "暂无收藏院校" : "暂无匹配院校"}
            </p>
            <p className="mt-1 text-xs text-[var(--text-stone)]">
              {showSavedOnly && savedIds.length === 0
                ? "No saved universities yet — click the bookmark icon on any card to save it."
                : "No universities match your current filters."}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 rounded border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium text-[var(--text-ink)] hover:border-[var(--accent-cinnabar)] cursor-pointer"
            >
              {showSavedOnly && savedIds.length === 0 ? "Show All Universities" : "Reset Filters"}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredUniversities.map((uni) => (
                <UniversityCard key={uni.id} university={uni} />
              ))}
            </div>

            <div className="flex flex-col items-center justify-center gap-3 pt-4 pb-2">
              <div className="flex flex-wrap items-center justify-center gap-3">
                {remainingInCatalog > 0 && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-2.5 text-xs font-medium text-[var(--text-ink)] transition-colors hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)] disabled:opacity-60 cursor-pointer"
                  >
                    {loadingMore ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-cinnabar)]" />
                    ) : (
                      <PlusCircle className="h-3.5 w-3.5 text-[var(--accent-cinnabar)]" />
                    )}
                    {loadingMore
                      ? "Adding 15 universities..."
                      : `Load 15 More Universities (${remainingInCatalog} remaining)`}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDiscoverCsc}
                  disabled={discoveringCsc}
                  className="inline-flex items-center gap-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-stone)] transition-colors hover:border-[var(--status-celadon)] hover:text-[var(--status-celadon)] disabled:opacity-60 cursor-pointer"
                >
                  {discoveringCsc ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Compass className="h-3.5 w-3.5" />
                  )}
                  {discoveringCsc
                    ? "Discovering 15 universities..."
                    : "Discover +15 China Universities (Directory)"}
                </button>
              </div>

              {discoverMsg && (
                <p className="text-[11px] text-[var(--status-celadon)]">{discoverMsg}</p>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 py-4 text-center text-[11px] text-[var(--text-stone)]">
        奖学金志 · ScholarScroll — Discovery, extraction & tracking only (no automated submissions).
      </footer>

      <AddUniversityModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={(newUni) => {
          setUniversities((prev) => [newUni, ...prev]);
        }}
      />
    </div>
  );
}
