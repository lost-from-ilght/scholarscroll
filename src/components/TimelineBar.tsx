"use client";

import React, { useEffect, useState } from "react";

interface TimelineBarProps {
  openDate: string | null;
  deadlineDate: string | null;
  status: string;
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "TBA";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "2-digit",
    timeZone: "UTC",
  });
}

export function TimelineBar({ openDate, deadlineDate, status }: TimelineBarProps) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
  }, []);

  const openMs = openDate ? new Date(openDate).getTime() : null;
  const deadMs = deadlineDate ? new Date(deadlineDate).getTime() : null;

  let progress = 0;
  let daysLabel = "Dates TBA";
  let daysColor = "text-[var(--text-stone)]";

  if (now !== null && deadMs) {
    const diffDays = Math.ceil((deadMs - now) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      progress = 100;
      daysLabel = `Closed ${Math.abs(diffDays)}d ago`;
      daysColor = "text-[var(--text-stone)]";
    } else if (openMs && now < openMs) {
      const untilOpen = Math.ceil((openMs - now) / (1000 * 60 * 60 * 24));
      progress = 0;
      daysLabel = `Opens in ${untilOpen}d`;
      daysColor = "text-[var(--status-ochre)]";
    } else {
      if (openMs && deadMs > openMs) {
        progress = Math.round(
          Math.max(4, Math.min(96, ((now - openMs) / (deadMs - openMs)) * 100))
        );
      } else {
        progress = 50;
      }
      daysLabel = diffDays === 0 ? "Due today" : `${diffDays}d remaining`;
      daysColor =
        diffDays <= 21
          ? "text-[var(--accent-cinnabar)] font-medium"
          : "text-[var(--status-celadon)]";
    }
  } else if (deadMs) {
    daysLabel = "Calculating...";
  } else if (status === "OPEN") {
    daysLabel = "Rolling / Open";
    daysColor = "text-[var(--status-celadon)]";
    progress = 45;
  }

  const barFillColor =
    status === "CLOSED"
      ? "bg-[var(--text-stone)]/40"
      : status === "UPCOMING"
      ? "bg-[var(--status-ochre)]"
      : "bg-[var(--accent-cinnabar)]";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px] tabular-nums">
        <span className="text-[var(--text-stone)]">
          {formatShortDate(openDate)} → {formatShortDate(deadlineDate)}
        </span>
        <span className={daysColor}>{daysLabel}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[var(--border-hairline)] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barFillColor}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
