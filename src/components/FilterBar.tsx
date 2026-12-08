"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  DEGREE_LABELS,
  FIELD_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type DegreeLevel,
  type ScholarshipStatus,
  type ScholarshipType,
  type StudyField,
} from "@/lib/types";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statuses: ScholarshipStatus[];
  onToggleStatus: (value: ScholarshipStatus) => void;
  types: ScholarshipType[];
  onToggleType: (value: ScholarshipType) => void;
  degrees: DegreeLevel[];
  onToggleDegree: (value: DegreeLevel) => void;
  fields: StudyField[];
  onToggleField: (value: StudyField) => void;
  totalShowing: number;
  onReset: () => void;
  hasAnyFilter: boolean;
}

function PillToggle({
  active,
  label,
  onClick,
  tone = "default",
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  tone?: "default" | "open" | "upcoming";
}) {
  const activeClass =
    tone === "open"
      ? "border-[var(--status-celadon)] bg-[var(--status-celadon-soft)] text-[var(--status-celadon)] font-medium"
      : tone === "upcoming"
      ? "border-[var(--status-ochre)] bg-[var(--status-ochre-soft)] text-[var(--status-ochre)] font-medium"
      : "border-[var(--accent-cinnabar)] bg-[var(--accent-cinnabar-soft)] text-[var(--accent-cinnabar)] font-medium";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[3px] border px-2 py-1 text-[11px] transition-colors cursor-pointer ${
        active
          ? activeClass
          : "border-[var(--border-hairline)] bg-[var(--bg-page)]/60 text-[var(--text-stone)] hover:border-[var(--border-strong)] hover:text-[var(--text-ink)]"
      }`}
    >
      {label}
    </button>
  );
}

export function FilterBar({
  search,
  onSearchChange,
  statuses,
  onToggleStatus,
  types,
  onToggleType,
  degrees,
  onToggleDegree,
  fields,
  onToggleField,
  totalShowing,
  onReset,
  hasAnyFilter,
}: FilterBarProps) {
  const [expanded, setExpanded] = useState(true);

  const activeFilterCount =
    statuses.length + types.length + degrees.length + fields.length;

  return (
    <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 p-3.5 sm:p-4 space-y-3.5">
      {/* Top Search & Summary Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-stone)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search university, city, or scholarship..."
            className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 py-1.5 pl-8 pr-3 text-xs text-[var(--text-ink)] placeholder:text-[var(--text-stone)]/70 focus:border-[var(--accent-cinnabar)] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/60 px-2.5 py-1 text-[11px] font-medium text-[var(--text-ink)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            <SlidersHorizontal className="h-3 w-3 text-[var(--accent-cinnabar)]" />
            Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-[var(--accent-cinnabar)] px-1.5 py-0.2 text-[10px] text-[#FCFBF7] tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <span className="text-xs tabular-nums text-[var(--text-stone)]">
            {totalShowing} {totalShowing === 1 ? "school" : "schools"}
          </span>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-cinnabar)] hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Multi-Select Filter Groups */}
      {expanded && (
        <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-3.5 lg:grid-cols-12">
          {/* Status + Degree + Type */}
          <div className="space-y-2.5 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
                Status
              </span>
              {(["OPEN", "UPCOMING", "CLOSED"] as ScholarshipStatus[]).map((k) => (
                <PillToggle
                  key={k}
                  active={statuses.includes(k)}
                  label={STATUS_LABELS[k]}
                  tone={k === "OPEN" ? "open" : k === "UPCOMING" ? "upcoming" : "default"}
                  onClick={() => onToggleStatus(k)}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
                Degree
              </span>
              {(["BACHELOR", "MASTER", "PHD"] as DegreeLevel[]).map((k) => (
                <PillToggle
                  key={k}
                  active={degrees.includes(k)}
                  label={DEGREE_LABELS[k]}
                  onClick={() => onToggleDegree(k)}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
                Type
              </span>
              {(Object.keys(TYPE_LABELS) as ScholarshipType[]).map((k) => (
                <PillToggle
                  key={k}
                  active={types.includes(k)}
                  label={TYPE_LABELS[k]}
                  onClick={() => onToggleType(k)}
                />
              ))}
            </div>
          </div>

          {/* Fields of Study (Multi-Select) */}
          <div className="border-t border-[var(--border-hairline)] pt-2.5 lg:border-t-0 lg:border-l lg:pl-4 lg:pt-0 lg:col-span-7">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-stone)]">
                Fields of Study (multi-select)
              </span>
              {fields.length > 0 && (
                <span className="text-[10px] text-[var(--accent-cinnabar)]">
                  {fields.length} selected
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(FIELD_LABELS) as StudyField[]).map((k) => (
                <PillToggle
                  key={k}
                  active={fields.includes(k)}
                  label={FIELD_LABELS[k]}
                  onClick={() => onToggleField(k)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
