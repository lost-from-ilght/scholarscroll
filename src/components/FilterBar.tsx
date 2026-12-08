"use client";

import React from "react";
import { Search, X } from "lucide-react";
import {
  DEGREE_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type DegreeLevel,
  type ScholarshipStatus,
  type ScholarshipType,
} from "@/lib/types";

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: ScholarshipStatus | "ALL";
  onStatusChange: (value: ScholarshipStatus | "ALL") => void;
  type: ScholarshipType | "ALL";
  onTypeChange: (value: ScholarshipType | "ALL") => void;
  degreeLevel: DegreeLevel | "ALL";
  onDegreeLevelChange: (value: DegreeLevel | "ALL") => void;
  totalShowing: number;
  onReset: () => void;
}

export function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  type,
  onTypeChange,
  degreeLevel,
  onDegreeLevelChange,
  totalShowing,
  onReset,
}: FilterBarProps) {
  const hasFilters =
    search.trim() !== "" || status !== "ALL" || type !== "ALL" || degreeLevel !== "ALL";

  return (
    <section className="rounded-md border border-[#E5E0D5] bg-[#FDFCF9] p-3 sm:p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
        {/* Search */}
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B665E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search university, city, or scholarship..."
            className="w-full rounded border border-[#E5E0D5] bg-[#F7F5F0]/60 py-1.5 pl-8 pr-3 text-xs text-[#1C1B19] placeholder:text-[#6B665E]/70 focus:border-[#B83B2A] focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <div className="lg:col-span-2">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as ScholarshipStatus | "ALL")}
            className="w-full rounded border border-[#E5E0D5] bg-[#F7F5F0]/60 px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#B83B2A] focus:outline-none"
          >
            <option value="ALL">Status: All</option>
            {(Object.keys(STATUS_LABELS) as ScholarshipStatus[]).map((k) => (
              <option key={k} value={k}>
                {STATUS_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        {/* Scholarship Type Filter */}
        <div className="lg:col-span-3">
          <select
            value={type}
            onChange={(e) => onTypeChange(e.target.value as ScholarshipType | "ALL")}
            className="w-full rounded border border-[#E5E0D5] bg-[#F7F5F0]/60 px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#B83B2A] focus:outline-none"
          >
            <option value="ALL">Type: All Scholarships</option>
            {(Object.keys(TYPE_LABELS) as ScholarshipType[]).map((k) => (
              <option key={k} value={k}>
                {TYPE_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        {/* Degree Level Filter */}
        <div className="lg:col-span-2">
          <select
            value={degreeLevel}
            onChange={(e) => onDegreeLevelChange(e.target.value as DegreeLevel | "ALL")}
            className="w-full rounded border border-[#E5E0D5] bg-[#F7F5F0]/60 px-2.5 py-1.5 text-xs text-[#1C1B19] focus:border-[#B83B2A] focus:outline-none"
          >
            <option value="ALL">Degree: All</option>
            {(["BACHELOR", "MASTER", "PHD"] as DegreeLevel[]).map((k) => (
              <option key={k} value={k}>
                {DEGREE_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        {/* Count & Reset */}
        <div className="flex items-center justify-between gap-2 lg:col-span-1 lg:justify-end">
          <span className="text-xs tabular-nums text-[#6B665E] whitespace-nowrap">
            {totalShowing} {totalShowing === 1 ? "school" : "schools"}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Reset filters"
              className="inline-flex items-center gap-0.5 text-xs text-[#B83B2A] hover:underline cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
