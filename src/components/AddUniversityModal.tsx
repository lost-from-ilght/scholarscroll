"use client";

import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import type { Region, UniversityDTO } from "@/lib/types";

interface AddUniversityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (university: UniversityDTO) => void;
}

export function AddUniversityModal({
  isOpen,
  onClose,
  onCreated,
}: AddUniversityModalProps) {
  const [nameEn, setNameEn] = useState("");
  const [nameZh, setNameZh] = useState("");
  const [region, setRegion] = useState<Region>("MAINLAND_CHINA");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [officialWebsite, setOfficialWebsite] = useState("");
  const [admissionsUrl, setAdmissionsUrl] = useState("");
  const [portalUrl, setPortalUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn,
          nameZh,
          region,
          city,
          province,
          officialWebsite,
          admissionsUrl,
          portalUrl,
        }),
      });
      const data = (await res.json()) as { university?: UniversityDTO; error?: string };
      if (!res.ok || !data.university) {
        throw new Error(data.error || "Failed to add university");
      }

      onCreated(data.university);
      setNameEn("");
      setNameZh("");
      setCity("");
      setProvince("");
      setOfficialWebsite("");
      setAdmissionsUrl("");
      setPortalUrl("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add university");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
          <div>
            <h2 className="font-serif-sc text-lg font-semibold text-[var(--text-ink)]">
              Add University · 新增院校
            </h2>
            <p className="text-xs text-[var(--text-stone)]">
              Track a new admissions page and trigger automated extraction.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--text-stone)] hover:text-[var(--text-ink)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {error && (
            <div className="rounded border border-[var(--accent-cinnabar)]/40 bg-[var(--accent-cinnabar-soft)] px-3 py-2 text-xs text-[var(--accent-cinnabar)]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                University Name (English) *
              </label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Tsinghua University"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                Chinese Name (中文名称)
              </label>
              <input
                type="text"
                value={nameZh}
                onChange={(e) => setNameZh(e.target.value)}
                placeholder="e.g. 清华大学"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                Region *
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as Region)}
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              >
                <option value="MAINLAND_CHINA">Mainland China</option>
                <option value="HONG_KONG">Hong Kong</option>
                <option value="TAIWAN">Taiwan</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Beijing"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                Province / SAR
              </label>
              <input
                type="text"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                placeholder="e.g. Beijing"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
              International Admissions / Scholarship URL *
            </label>
            <input
              type="url"
              required
              value={admissionsUrl}
              onChange={(e) => setAdmissionsUrl(e.target.value)}
              placeholder="https://gradadmission.tsinghua.edu.cn/"
              className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                Official Website
              </label>
              <input
                type="url"
                value={officialWebsite}
                onChange={(e) => setOfficialWebsite(e.target.value)}
                placeholder="https://www.tsinghua.edu.cn/en/"
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-stone)] mb-1">
                Application Portal URL
              </label>
              <input
                type="url"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-page)]/70 px-2.5 py-1.5 text-xs text-[var(--text-ink)] focus:border-[var(--accent-cinnabar)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-stone)] hover:text-[var(--text-ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded bg-[var(--accent-cinnabar)] px-4 py-1.5 text-xs font-medium text-[#FCFBF7] hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {submitting ? "Adding & Scraping..." : "Add & Scrape"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
