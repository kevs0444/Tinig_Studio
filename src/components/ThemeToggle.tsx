"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export const THEME_STORAGE_KEY = "tinig_studio_theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const handleToggle = () => {
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // Ignore storage failures
    }
    setIsDark(nextDark);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#5F5E5A] transition-colors hover:border-[#171715] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:border-[#F5F4EF] dark:hover:text-[#F5F4EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
