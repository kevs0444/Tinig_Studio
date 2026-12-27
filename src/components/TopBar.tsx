"use client";

import { useEffect, useState } from "react";
import {
  AudioLines,
  BarChart3,
  BookOpen,
  FileText,
  Film,
  Layers,
  LayoutList,
  Loader2,
  Lock,
  Menu,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  Share2,
  Sparkles,
  Subtitles,
  Volume2,
  X,
} from "lucide-react";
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

const SIDEBAR_COLLAPSED_KEY = "tinig_studio_sidebar_collapsed_v1";

const SS_NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Mic }[] = [
  { id: "studio", label: "Studio", icon: Mic },
  { id: "beats", label: "Beat Sheet", icon: LayoutList },
  { id: "takes", label: "Takes", icon: AudioLines },
  { id: "srt", label: "SRT Export", icon: FileText },
  { id: "topics", label: "Topics", icon: BookOpen },
  { id: "insights", label: "Insights", icon: BarChart3 },
  { id: "admin", label: "Admin", icon: Settings2 },
];

const PC_NAV_ITEMS: { id: PixelCortexTab; label: string; icon: typeof Film }[] = [
  { id: "pc_episodes", label: "Episodes", icon: Film },
  { id: "pc_storyboards", label: "Subtitles", icon: Subtitles },
  { id: "pc_assets", label: "Anatomy Assets", icon: Layers },
  { id: "pc_fb_copy", label: "FB Reels Copy", icon: Share2 },
  { id: "pc_insights", label: "Insights", icon: BarChart3 },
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

  const handleGoHome = () => {
    if (isPixelCortex) {
      onSelectPixelCortexTab("pc_episodes");
    } else {
      onSelectTab("studio");
    }
    setMobileOpen(false);
  };

  const renderNavLinks = (isCollapsedMode: boolean, closeDrawerOnClick: boolean) => {
    if (!isPixelCortex) {
      return SS_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const badge = item.id === "takes" && takesCount > 0 ? takesCount : null;
        return (
          <button
            key={item.id}
            type="button"
            title={isCollapsedMode ? item.label : undefined}
            aria-label={item.label}
            aria-current={isActive ? "page" : undefined}
            onClick={() => {
              onSelectTab(item.id);
              if (closeDrawerOnClick) setMobileOpen(false);
            }}
            className={`group relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826] ${
              isCollapsedMode ? "justify-center px-2" : ""
            } ${
              isActive
                ? "bg-[#FDF3F0] font-semibold text-[#D94826] dark:bg-[#2F1D18] dark:text-[#F49A83]"
                : "text-[#5F5E5A] hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
            }`}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-[#D94826] dark:bg-[#E85D3B]"
              />
            )}
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCollapsedMode && <span className="truncate">{item.label}</span>}
            {!isCollapsedMode && badge !== null && (
              <span className="ml-auto rounded-full bg-[#171715]/8 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#5F5E5A] dark:bg-white/10 dark:text-[#D1CFC7]">
                {badge}
              </span>
            )}
            {isCollapsedMode && badge !== null && (
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#D94826]" />
            )}
          </button>
        );
      });
    }

    return PC_NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const isActive = pixelCortexTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          title={isCollapsedMode ? item.label : undefined}
          aria-label={item.label}
          aria-current={isActive ? "page" : undefined}
          onClick={() => {
            onSelectPixelCortexTab(item.id);
            if (closeDrawerOnClick) setMobileOpen(false);
          }}
          className={`group relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] ${
            isCollapsedMode ? "justify-center px-2" : ""
          } ${
            isActive
              ? "bg-[#F5F3FF] font-semibold text-[#6D28D9] dark:bg-[#262038] dark:text-[#C4B5FD]"
              : "text-[#5F5E5A] hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
          }`}
        >
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-[#7C3AED] dark:bg-[#A78BFA]"
            />
          )}
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCollapsedMode && <span className="truncate">{item.label}</span>}
        </button>
      );
    });
  };

  const renderSidebarBody = (isCollapsedMode: boolean, closeDrawerOnClick: boolean) => (
    <div className="flex h-full flex-col">
      {/* Header: Logo + Collapse / Close */}
      <div
        className={`flex items-center border-b border-[#E5E3DC] px-3 py-3.5 dark:border-[#2E2E2A] ${
          isCollapsedMode ? "justify-center" : "justify-between"
        }`}
      >
        <a
          href="#studio"
          onClick={(e) => {
            e.preventDefault();
            handleGoHome();
          }}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D94826]"
        >
          <TinigLogo size="sm" showWordmark={!isCollapsedMode} />
        </a>

        {closeDrawerOnClick ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5F5E5A] hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          !isCollapsedMode && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#5F5E5A] transition-colors hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )
        )}
      </div>

      {isCollapsedMode && !closeDrawerOnClick && (
        <div className="flex justify-center border-b border-[#E5E3DC] py-2 dark:border-[#2E2E2A]">
          <button
            type="button"
            onClick={toggleCollapsed}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#5F5E5A] transition-colors hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Brand Switcher */}
      <div className="border-b border-[#E5E3DC] p-3 dark:border-[#2E2E2A]">
        {!isCollapsedMode ? (
          <div>
            <p className="mb-1.5 px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8E8C84] dark:text-[#73726B]">
              Workspace
            </p>
            <div
              role="tablist"
              aria-label="Active brand workspace"
              className="grid grid-cols-2 gap-1 rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-[11px] font-semibold dark:border-[#2E2E2A] dark:bg-[#111110]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isPixelCortex}
                onClick={() => onSelectBrand("system_shapers")}
                className={`rounded-md px-2 py-1.5 transition-colors whitespace-nowrap ${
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
                className={`rounded-md px-2 py-1.5 transition-colors whitespace-nowrap ${
                  isPixelCortex
                    ? "bg-white text-[#6D28D9] shadow-xs dark:bg-[#262038] dark:text-[#C4B5FD]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                Pixel Cortex
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              title="System Shapers"
              aria-label="Switch to System Shapers"
              onClick={() => onSelectBrand("system_shapers")}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-[10px] font-bold transition-colors ${
                !isPixelCortex
                  ? "bg-[#D94826] text-white"
                  : "bg-[#F3F2EE] text-[#5F5E5A] hover:text-[#171715] dark:bg-[#222220] dark:text-[#A3A199]"
              }`}
            >
              SS
            </button>
            <button
              type="button"
              title="Pixel Cortex"
              aria-label="Switch to Pixel Cortex"
              onClick={() => onSelectBrand("pixel_cortex")}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-md font-mono text-[10px] font-bold transition-colors ${
                isPixelCortex
                  ? "bg-[#7C3AED] text-white"
                  : "bg-[#F3F2EE] text-[#5F5E5A] hover:text-[#171715] dark:bg-[#222220] dark:text-[#A3A199]"
              }`}
            >
              PC
            </button>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Primary studio sections"
        className="flex-1 space-y-1 overflow-y-auto p-3"
      >
        {!isCollapsedMode && (
          <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8E8C84] dark:text-[#73726B]">
            {isPixelCortex ? "Pixel Engine" : "3D Stickman"}
          </p>
        )}
        {renderNavLinks(isCollapsedMode, closeDrawerOnClick)}
      </nav>

      {/* Bottom Footer: Primary Brand Action + Theme/Lock */}
      <div className="space-y-2.5 border-t border-[#E5E3DC] p-3 dark:border-[#2E2E2A]">
        {!isPixelCortex ? (
          <button
            type="button"
            onClick={() => {
              onGenerateFull();
              if (closeDrawerOnClick) setMobileOpen(false);
            }}
            disabled={isGenerating}
            title={isCollapsedMode ? "Generate Voice" : undefined}
            aria-label="Generate Voice"
            className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#D94826] text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE3B1C] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826] ${
              isCollapsedMode ? "px-0" : "px-3"
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                {!isCollapsedMode && <span>Synthesizing...</span>}
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!isCollapsedMode && <span>Generate Voice</span>}
              </>
            )}
          </button>
        ) : (
          <div
            title={isCollapsedMode ? "Zero-VO · Pure Pixel" : undefined}
            className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] font-mono text-[11px] font-semibold text-[#6D28D9] dark:border-[#3B2F63] dark:bg-[#262038] dark:text-[#C4B5FD] ${
              isCollapsedMode ? "px-0" : "px-2.5"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!isCollapsedMode && <span className="truncate">Zero-VO · Pure Pixel</span>}
          </div>
        )}

        <div
          className={`flex items-center gap-2 ${
            isCollapsedMode ? "flex-col justify-center" : "justify-between"
          }`}
        >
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
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E5E3DC] bg-white transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen dark:border-[#2E2E2A] dark:bg-[#1A1A18] ${
          collapsed ? "w-[68px]" : "w-[252px]"
        }`}
      >
        {renderSidebarBody(collapsed, false)}
      </aside>

      {/* Mobile / Tablet Compact Top Bar + Slide-Over Drawer */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#E5E3DC] bg-white px-4 py-2.5 lg:hidden dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleGoHome();
            }}
            className="shrink-0"
          >
            <TinigLogo size="sm" showWordmark />
          </a>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`hidden sm:inline-flex items-center rounded-md px-2 py-1 font-mono text-[10px] font-semibold ${
              isPixelCortex
                ? "bg-[#F5F3FF] text-[#6D28D9] dark:bg-[#262038] dark:text-[#C4B5FD]"
                : "bg-[#FDF3F0] text-[#D94826] dark:bg-[#2F1D18] dark:text-[#F49A83]"
            }`}
          >
            {isPixelCortex ? "Pixel Cortex" : "System Shapers"}
          </span>
          {!isPixelCortex ? (
            <button
              type="button"
              onClick={onGenerateFull}
              disabled={isGenerating}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#D94826] px-3 text-xs font-semibold text-white hover:bg-[#BE3B1C] disabled:opacity-60"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden xs:inline">Generate</span>
            </button>
          ) : (
            <ThemeToggle />
          )}
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Studio navigation"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[272px] max-w-[85vw] border-r border-[#E5E3DC] bg-white shadow-2xl dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
            {renderSidebarBody(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
