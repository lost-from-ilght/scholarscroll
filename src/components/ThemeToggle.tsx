"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("scholarscroll-theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to Light Mode (Xuan Paper)" : "Switch to Dark Mode (Inkstone)"}
      title={dark ? "Light Mode · 宣纸" : "Dark Mode · 砚台"}
      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-stone)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-ink)] cursor-pointer"
    >
      {mounted && dark ? (
        <Sun className="h-3.5 w-3.5 text-[var(--status-ochre)]" />
      ) : (
        <Moon className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
