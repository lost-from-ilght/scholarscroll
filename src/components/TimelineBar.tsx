"use client";

import React from "react";

interface TimelineBarProps {
  openDate: string | null;
  deadlineDate: string | null;
  status: string;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" });
}

export function TimelineBar({ openDate, deadlineDate, status }: TimelineBarProps) {
  const now = Date.now();
  const openMs = openDate ? new Date(openDate).getTime() : null;
  const deadMs = deadlineDate ? new Date(deadlineDate).getTime() : null;

  let progress = 0;
  let daysLabel = "Dates TBA";
  let daysColor = "text-[#6B665E]";

  if (deadMs) {
    const diffDays = Math.ceil((deadMs - now) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      progress = 100;
      daysLabel = `Closed ${Math.abs(diffDays)}d ago`;
      daysColor = "text-[#6B665E]";
    } else if (openMs && now < openMs) {
      const untilOpen = Math.ceil((openMs - now) / (1000 * 60 * 60 * 24));
      progress = 0;
      daysLabel = `Opens in ${untilOpen}d`;
      daysColor = "text-[#B5832D]";
    } else {
      if (openMs && deadMs > openMs) {
        progress = Math.max(4, Math.min(96, ((now - openMs) / (deadMs - openMs)) * 100));
      } else {
        progress = 50;
      }
      daysLabel = diffDays === 0 ? "Due today" : `${diffDays}d remaining`;
      daysColor = diffDays <= 21 ? "text-[#B83B2A] font-medium" : "text-[#4A6B5D]";
    }
  } else if (status === "OPEN") {
    daysLabel = "Rolling / Open";
    daysColor = "text-[#4A6B5D]";
    progress = 45;
  }

  const barFillColor =
    status === "CLOSED"
      ? "bg-[#6B665E]/40"
      : status === "UPCOMING"
      ? "bg-[#B5832D]"
      : "bg-[#B83B2A]";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] tabular-nums">
        <span className="text-[#6B665E]">
          {formatShortDate(openDate)} → {formatShortDate(deadlineDate)}
        </span>
        <span className={daysColor}>{daysLabel}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#E5E0D5]/80 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barFillColor}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
