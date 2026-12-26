"use client";

import { Loader2, Lock, Sparkles, Volume2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TinigLogo } from "@/components/TinigLogo";
import type { ActiveTab, PixelCortexTab, StudioBrand } from "@/types";

interface TopBarProps {
  activeBrand: StudioBrand;
  onSelectBrand: (brand: StudioBrand) => void;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  pixelCortexTab: PixelCortexTab;
  onSelectPixelCortexTab: (tab: PixelCortexTab) => void;
  takesCount: number;
  isGenerating: boolean;
  onGenerateFull: () => void;
  showLockButton?: boolean;
  onLockStudio?: () => void;
}

const SS_NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: "studio", label: "Studio" },
  { id: "beats", label: "Beat Sheet" },
  { id: "takes", label: "Takes" },
  { id: "srt", label: "SRT Export" },
  { id: "topics", label: "Topics" },
  { id: "insights", label: "Insights" },
  { id: "admin", label: "Admin" },
];

const PC_NAV_ITEMS: { id: PixelCortexTab; label: string }[] = [
  { id: "pc_episodes", label: "Episodes" },
  { id: "pc_storyboards", label: "Subtitles" },
  { id: "pc_assets", label: "Anatomy Assets" },
  { id: "pc_fb_copy", label: "FB Reels Copy" },
  { id: "pc_insights", label: "Insights" },
];

export function TopBar({
  activeBrand,
  onSelectBrand,
  activeTab,
  onSelectTab,
  pixelCortexTab,
  onSelectPixelCortexTab,
  takesCount,
  isGenerating,
  onGenerateFull,
  showLockButton = false,
  onLockStudio,
}: TopBarProps) {
  const isPixelCortex = activeBrand === "pixel_cortex";

  return (
    <header className="border-b border-[#E5E3DC] bg-[#FFFFFF] dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Zone 1: Tinig Studio Logo + Brand Switcher */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              if (isPixelCortex) {
                onSelectPixelCortexTab("pc_episodes");
              } else {
                onSelectTab("studio");
              }
            }}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D94826]"
          >
            <TinigLogo size="sm" showWordmark />
          </a>

          <div
            role="tablist"
            aria-label="Active brand workspace"
            className="hidden sm:inline-flex items-center rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-xs font-semibold dark:border-[#2E2E2A] dark:bg-[#111110]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isPixelCortex}
              onClick={() => onSelectBrand("system_shapers")}
              className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                !isPixelCortex
                  ? "bg-white text-[#D94826] shadow-xs dark:bg-[#222220] dark:text-[#E85D3B]"
                  : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              }`}
            >
              System Shapers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isPixelCortex}
              onClick={() => onSelectBrand("pixel_cortex")}
              className={`rounded-md px-2.5 py-1 transition-colors whitespace-nowrap ${
                isPixelCortex
                  ? "bg-white text-[#6D28D9] shadow-xs dark:bg-[#262038] dark:text-[#C4B5FD]"
                  : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              }`}
            >
              Pixel Cortex
            </button>
          </div>
        </div>

        {/* Zone 2: Brand-scoped navigation links */}
        <nav
          aria-label="Primary studio sections"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {!isPixelCortex
            ? SS_NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const suffix = item.id === "takes" && takesCount > 0 ? ` (${takesCount})` : "";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D94826] ${
                      isActive
                        ? "text-[#171715] font-semibold dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {item.label}
                    {suffix && (
                      <span className="ml-0.5 font-mono text-xs tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                        {suffix}
                      </span>
                    )}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#D94826] dark:bg-[#E85D3B]"
                      />
                    )}
                  </button>
                );
              })
            : PC_NAV_ITEMS.map((item) => {
                const isActive = pixelCortexTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectPixelCortexTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C3AED] ${
                      isActive
                        ? "text-[#171715] font-semibold dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#7C3AED] dark:bg-[#A78BFA]"
                      />
                    )}
                  </button>
                );
              })}
        </nav>

        {/* Zone 3: Theme Toggle + Optional Lock + Brand CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          {showLockButton && onLockStudio && (
            <button
              type="button"
              onClick={onLockStudio}
              aria-label="Lock studio"
              title="Lock studio"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#5F5E5A] transition-colors hover:border-[#171715] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:border-[#F5F4EF] dark:hover:text-[#F5F4EF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {!isPixelCortex ? (
            <button
              type="button"
              onClick={onGenerateFull}
              disabled={isGenerating}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#D94826] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE3B1C] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Voice</span>
                </>
              )}
            </button>
          ) : (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-3 font-mono text-xs font-semibold text-[#6D28D9] whitespace-nowrap shrink-0 dark:border-[#3B2F63] dark:bg-[#262038] dark:text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Zero-VO · Pure Pixel
            </span>
          )}
        </div>
      </div>

      {/* Mobile brand switcher + navigation row */}
      <div className="flex sm:hidden items-center justify-center gap-1 border-t border-[#ECEAE4] px-4 py-2 dark:border-[#2E2E2A]">
        <button
          type="button"
          onClick={() => onSelectBrand("system_shapers")}
          className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
            !isPixelCortex
              ? "bg-[#D94826] text-white"
              : "bg-[#F3F2EE] text-[#5F5E5A] dark:bg-[#222220] dark:text-[#A3A199]"
          }`}
        >
          System Shapers
        </button>
        <button
          type="button"
          onClick={() => onSelectBrand("pixel_cortex")}
          className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
            isPixelCortex
              ? "bg-[#7C3AED] text-white"
              : "bg-[#F3F2EE] text-[#5F5E5A] dark:bg-[#222220] dark:text-[#A3A199]"
          }`}
        >
          Pixel Cortex
        </button>
      </div>

      <nav
        aria-label="Mobile studio sections"
        className="flex lg:hidden items-center gap-5 overflow-x-auto border-t border-[#ECEAE4] px-4 py-2 text-sm font-medium dark:border-[#2E2E2A]"
      >
        {!isPixelCortex
          ? SS_NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              const suffix = item.id === "takes" && takesCount > 0 ? ` (${takesCount})` : "";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? "text-[#D94826] font-semibold dark:text-[#E85D3B]"
                      : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  {item.label}
                  {suffix}
                </button>
              );
            })
          : PC_NAV_ITEMS.map((item) => {
              const isActive = pixelCortexTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPixelCortexTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`py-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? "text-[#6D28D9] font-semibold dark:text-[#C4B5FD]"
                      : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
      </nav>
    </header>
  );
}
