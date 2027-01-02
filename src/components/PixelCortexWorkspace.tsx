"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Cloud, Copy, ExternalLink, Layers, Plus, Search, ShieldCheck, Sparkles, Subtitles, X } from "lucide-react";
import { ChartActionBar } from "@/components/ChartActionBar";
import { PageInsightsView } from "@/components/PageInsightsView";
import {
  PIXEL_CORTEX_ASSETS,
  PIXEL_CORTEX_BRAND,
  PIXEL_CORTEX_DRIVE_ROOT_URL,
  PIXEL_CORTEX_EPISODES,
  PIXEL_CORTEX_STATUS_OPTIONS,
  type PixelCortexEpisode,
  type PixelCortexEpisodeStatus,
} from "@/data/pixelCortexData";
import type { PixelCortexTab, StudioBrand } from "@/types";

const PC_EPISODES_STORAGE_KEY = "tinig_studio_pixel_cortex_episodes_v1";

const VALID_PC_STATUSES = new Set<PixelCortexEpisodeStatus>(
  PIXEL_CORTEX_STATUS_OPTIONS.map((o) => o.value)
);

const STATUS_BADGE_STYLES: Record<PixelCortexEpisodeStatus, string> = {
  QUEUED:
    "bg-[#F3F2EE] text-[#5F5E5A] dark:bg-[#272336] dark:text-[#C5C2D4]",
  PENDING_REVIEW:
    "bg-[#FEF3C7] text-[#92400E] dark:bg-[#451A03]/50 dark:text-[#FCD34D]",
  APPROVED:
    "bg-[#DBEAFE] text-[#1E40AF] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]",
  PUBLISHED:
    "bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D]/40 dark:text-[#86EFAC]",
};

function mergeStoredEpisodes(raw: unknown): PixelCortexEpisode[] {
  const seededById = new Map(PIXEL_CORTEX_EPISODES.map((e) => [e.episodeId, e]));
  if (!Array.isArray(raw)) {
    return PIXEL_CORTEX_EPISODES.map((e) => ({ ...e }));
  }

  const merged: PixelCortexEpisode[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const candidate = item as Partial<PixelCortexEpisode>;
    const id = typeof candidate.episodeId === "string" ? candidate.episodeId.trim() : "";
    if (!id || seen.has(id)) continue;
    // Drop the old ep002_bruise_outline placeholder so the real ep002_wrinkled_fingers + ep003_bruise_outline appear cleanly
    if (id === "ep002_bruise_outline" && !seededById.has(id)) continue;

    seen.add(id);
    const seed = seededById.get(id);
    const rawStatus =
      candidate.status === ("PASS_PENDING_HUMAN_REVIEW" as string)
        ? "PENDING_REVIEW"
        : candidate.status;
    const status: PixelCortexEpisodeStatus =
      rawStatus && VALID_PC_STATUSES.has(rawStatus)
        ? rawStatus
        : seed?.status ?? "QUEUED";

    if (seed) {
      const seedApproved = seed.status === "APPROVED" && status === "PENDING_REVIEW";
      merged.push({
        ...seed,
        status: seedApproved ? "APPROVED" : status,
        gdriveBackedUp: seed.gdriveBackedUp || Boolean(candidate.gdriveBackedUp),
        gdriveUrl: seed.gdriveUrl || candidate.gdriveUrl || "",
        sourceBackupZip: seed.sourceBackupZip || candidate.sourceBackupZip,
        backupNotes: seed.backupNotes || candidate.backupNotes,
      });
    } else {
      const title = typeof candidate.title === "string" ? candidate.title.trim() : "";
      if (!title) continue;
      merged.push({
        episodeId: id,
        title,
        category: typeof candidate.category === "string" ? candidate.category : "Science & Physics",
        status,
        durationSec:
          typeof candidate.durationSec === "number" && Number.isFinite(candidate.durationSec) && candidate.durationSec > 0
            ? Math.round(candidate.durationSec)
            : 30,
        renderMode: candidate.renderMode === "pure_pixel_only" ? "pure_pixel_only" : "omni_flash_8bit",
        voiceoverAllowed: typeof candidate.voiceoverAllowed === "boolean" ? candidate.voiceoverAllowed : true,
        audioSummary:
          typeof candidate.audioSummary === "string" && candidate.audioSummary.trim()
            ? candidate.audioSummary.trim()
            : "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
        outputPath:
          typeof candidate.outputPath === "string" && candidate.outputPath.trim()
            ? candidate.outputPath.trim()
            : `Pixel Productions/${id}/final.mp4`,
        gdriveBackedUp: Boolean(candidate.gdriveBackedUp),
        gdriveUrl: typeof candidate.gdriveUrl === "string" ? candidate.gdriveUrl : "",
        sourceBackupZip: typeof candidate.sourceBackupZip === "string" ? candidate.sourceBackupZip : "",
        backupNotes: typeof candidate.backupNotes === "string" ? candidate.backupNotes : "Pending Drive backup",
        beats: Array.isArray(candidate.beats) ? candidate.beats : [],
        fbCopy: candidate.fbCopy && Array.isArray(candidate.fbCopy.hashtags) && candidate.fbCopy.hashtags.length === 5
          ? candidate.fbCopy
          : {
              hookCaption: `Ever wondered how ${title.toLowerCase().replace(/\?+$/, "")} actually works?`,
              hashtags: ["#PixelArt", "#ReelsViral", "#Animation", "#HowItWorks", "#ScienceFacts"],
              altHook: title,
            },
      });
    }
  }

  for (const seed of PIXEL_CORTEX_EPISODES) {
    if (!seen.has(seed.episodeId)) {
      merged.push({ ...seed });
      seen.add(seed.episodeId);
    }
  }

  return merged;
}

function getStatusLabel(status: PixelCortexEpisodeStatus): string {
  return PIXEL_CORTEX_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
}

interface PixelCortexWorkspaceProps {
  activeTab: PixelCortexTab;
  onSelectTab: (tab: PixelCortexTab) => void;
  onSwitchBrand?: (brand: StudioBrand) => void;
}

export function PixelCortexWorkspace({
  activeTab,
  onSelectTab,
  onSwitchBrand,
}: PixelCortexWorkspaceProps) {
  const [episodes, setEpisodes] = useState<PixelCortexEpisode[]>(() =>
    PIXEL_CORTEX_EPISODES.map((e) => ({ ...e }))
  );
  const [hydrated, setHydrated] = useState(false);
  const [selectedEpId, setSelectedEpId] = useState<string>(PIXEL_CORTEX_EPISODES[0].episodeId);
  const [episodeQuery, setEpisodeQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PixelCortexEpisodeStatus>("ALL");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDuration, setNewDuration] = useState("30");
  const [newEpisodeId, setNewEpisodeId] = useState("");
  const [assetQuery, setAssetQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PC_EPISODES_STORAGE_KEY);
      if (saved) {
        setEpisodes(mergeStoredEpisodes(JSON.parse(saved)));
      }
    } catch {
      // Ignore corrupt localStorage payloads
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(PC_EPISODES_STORAGE_KEY, JSON.stringify(episodes));
    } catch {
      // Ignore quota errors
    }
  }, [episodes, hydrated]);

  const selectedEp: PixelCortexEpisode = useMemo(
    () => episodes.find((e) => e.episodeId === selectedEpId) ?? episodes[0],
    [episodes, selectedEpId]
  );

  const episodeStats = useMemo(() => {
    return {
      total: episodes.length,
      queued: episodes.filter((e) => e.status === "QUEUED").length,
      pendingReview: episodes.filter((e) => e.status === "PENDING_REVIEW").length,
      approved: episodes.filter((e) => e.status === "APPROVED").length,
      published: episodes.filter((e) => e.status === "PUBLISHED").length,
      backedUp: episodes.filter((e) => e.gdriveBackedUp).length,
    };
  }, [episodes]);

  const filteredEpisodes = useMemo(() => {
    const q = episodeQuery.trim().toLowerCase();
    return episodes.filter((ep) => {
      if (statusFilter !== "ALL" && ep.status !== statusFilter) return false;
      if (!q) return true;
      const beatText = ep.beats.map((b) => b.subtitle).join(" ");
      return (
        ep.episodeId.toLowerCase().includes(q) ||
        ep.title.toLowerCase().includes(q) ||
        beatText.toLowerCase().includes(q)
      );
    });
  }, [episodes, episodeQuery, statusFilter]);

  const filteredAssets = useMemo(() => {
    const q = assetQuery.trim().toLowerCase();
    return PIXEL_CORTEX_ASSETS.filter((a) => {
      if (categoryFilter !== "all" && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.assetId.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.system.toLowerCase().includes(q)
      );
    });
  }, [assetQuery, categoryFilter]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  };

  const handleUpdateStatus = (episodeId: string, status: PixelCortexEpisodeStatus) => {
    setEpisodes((prev) =>
      prev.map((ep) => (ep.episodeId === episodeId ? { ...ep, status } : ep))
    );
  };

  const buildPcEpisodesAiText = () =>
    [
      `# Pixel Cortex — Episodes List (${episodes.length} total · pure_pixel_only, Zero Voiceover)`,
      "Use this list to avoid duplicates when planning new science/anatomy pixel-art episodes:",
      "",
      "| # | Episode ID | Title | Duration | Status | Drive Backup |",
      "| ---: | --- | --- | ---: | --- | --- |",
      ...episodes.map(
        (ep, idx) =>
          `| ${idx + 1} | ${ep.episodeId} | ${ep.title.replace(/\|/g, "\\|")} | ${ep.durationSec}s | ${getStatusLabel(ep.status)} | ${ep.gdriveBackedUp ? "Yes" : "No"} |`
      ),
    ].join("\n");

  const buildPcEpisodesCsv = () => {
    const esc = (v: string | number) => {
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') || s.includes("\n")
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const headers = ["#", "Episode ID", "Title", "Duration (sec)", "Status", "Drive Backed Up", "Drive URL", "Backup Notes"];
    const rows = episodes.map((ep, idx) => [
      idx + 1,
      ep.episodeId,
      ep.title,
      ep.durationSec,
      getStatusLabel(ep.status),
      ep.gdriveBackedUp ? "Yes" : "No",
      ep.gdriveUrl || "",
      ep.backupNotes || "",
    ]);
    return [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n") + "\n";
  };

  const buildPcEpisodesXlsxSheets = () => [
    {
      name: "Pixel Cortex Episodes",
      headers: ["#", "Episode ID", "Title", "Duration (sec)", "Status", "Drive Backed Up", "Drive URL", "Backup Notes"],
      rows: episodes.map((ep, idx) => [
        idx + 1,
        ep.episodeId,
        ep.title,
        ep.durationSec,
        getStatusLabel(ep.status),
        ep.gdriveBackedUp ? "Yes" : "No",
        ep.gdriveUrl || "",
        ep.backupNotes || "",
      ]),
    },
  ];

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;
    const nextNum = String(episodes.length + 1).padStart(3, "0");
    const slug = trimmedTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 28);
    const id = newEpisodeId.trim() || `ep${nextNum}_${slug || "idea"}`;
    if (episodes.some((ep) => ep.episodeId === id)) return;
    const parsedDur = Number.parseInt(newDuration, 10);
    const durationSec = Number.isFinite(parsedDur) && parsedDur >= 10 && parsedDur <= 180 ? parsedDur : 45;

    const idea: PixelCortexEpisode = {
      episodeId: id,
      title: trimmedTitle,
      category: "Science & Physics",
      status: "QUEUED",
      durationSec: 30,
      renderMode: "omni_flash_8bit",
      voiceoverAllowed: true,
      audioSummary: "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
      outputPath: `Pixel Productions/EP${nextNum} - ${trimmedTitle.replace(/[\\/:*?"<>|]/g, "")}/final.mp4`,
      gdriveBackedUp: false,
      gdriveUrl: "",
      backupNotes: "Pending Drive backup",
      beats: [],
      fbCopy: {
        hookCaption: `Ever wondered how ${trimmedTitle.toLowerCase().replace(/\?+$/, "")} actually works?`,
        hashtags: [
          "#PixelArt",
          "#ReelsViral",
          "#Animation",
          "#HowItWorks",
          "#ScienceFacts",
        ],
        altHook: trimmedTitle,
      },
    };
    setEpisodes((prev) => [...prev, idea]);
    setNewTitle("");
    setNewDuration("30");
    setNewEpisodeId("");
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Brand Banner */}
      <section className="rounded-xl border border-[#DDD6FE] bg-white p-5 dark:border-[#3B2F63] dark:bg-[#191624]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED]/10 px-2.5 py-0.5 text-xs font-semibold text-[#6D28D9] dark:bg-[#8B5CF6]/20 dark:text-[#C4B5FD]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {PIXEL_CORTEX_BRAND.name}
              </span>
              <span className="rounded-full bg-[#F3F2EE] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#5F5E5A] dark:bg-[#272336] dark:text-[#C5C2D4]">
                8-BIT OMNI FLASH · 3×10s
              </span>
              <span className="rounded-full bg-[#F3F2EE] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#5F5E5A] dark:bg-[#272336] dark:text-[#C5C2D4]">
                {PIXEL_CORTEX_BRAND.resolution}
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF]">
              Pixel Cortex Production Workspace
            </h1>
            <p className="text-sm text-[#5F5E5A] dark:text-[#A3A1B5]">
              Global English faceless pixel-art science episodes. All TTS and spoken narration controls are disabled on this branch.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#5F5E5A] dark:text-[#A3A1B5]">
            <a
              href={PIXEL_CORTEX_DRIVE_ROOT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 text-xs font-semibold text-[#6D28D9] hover:border-[#7C3AED] dark:border-[#3B2F63] dark:bg-[#262038] dark:text-[#C4B5FD]"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              Drive Backup ({episodeStats.backedUp}/{episodeStats.total})
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
              {PIXEL_CORTEX_ASSETS.length} Standardized Assets
            </span>
          </div>
        </div>
      </section>

      {activeTab === "pc_episodes" && (
        <div className="flex flex-col gap-4">
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">Total Episodes</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
                {episodeStats.total}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">Approved</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1E40AF] dark:text-[#93C5FD]">
                {episodeStats.approved}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">Published</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#166534] dark:text-[#86EFAC]">
                {episodeStats.published}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">Drive Backed Up</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#6D28D9] dark:text-[#C4B5FD]">
                {episodeStats.backedUp}/{episodeStats.total}
              </p>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col gap-3 rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A7872]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={episodeQuery}
                  onChange={(e) => setEpisodeQuery(e.target.value)}
                  placeholder="Search episodes or subtitles..."
                  className="w-full rounded-lg border border-[#E5E3DC] bg-white py-1.5 pl-8 pr-3 text-xs text-[#171715] focus-visible:outline-2 focus-visible:outline-[#7C3AED] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ChartActionBar
                  label={`All Pixel Cortex Episodes (${episodes.length})`}
                  fileSlug={`pixel-cortex-episodes-${new Date().toISOString().slice(0, 10)}`}
                  getAiText={buildPcEpisodesAiText}
                  getCsv={buildPcEpisodesCsv}
                  getXlsxSheets={buildPcEpisodesXlsxSheets}
                />
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                >
                  {showAddForm ? (
                    <>
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Close
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Idea
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(["ALL", "QUEUED", "PENDING_REVIEW", "APPROVED", "PUBLISHED"] as const).map((key) => {
                const isActive = statusFilter === key;
                const label = key === "ALL" ? `All (${episodeStats.total})` : getStatusLabel(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-[#7C3AED] text-white"
                        : "bg-[#F3F2EE] text-[#5F5E5A] hover:text-[#171715] dark:bg-[#272336] dark:text-[#C5C2D4] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddIdea}
                className="grid grid-cols-1 gap-2 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF]/60 p-3 sm:grid-cols-12 dark:border-[#3B2F63] dark:bg-[#262038]/50"
              >
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="New episode title (English, zero-VO science)..."
                  className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs text-[#171715] sm:col-span-6 dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                />
                <input
                  type="text"
                  value={newEpisodeId}
                  onChange={(e) => setNewEpisodeId(e.target.value)}
                  placeholder="Episode ID (optional)"
                  className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 font-mono text-xs text-[#171715] sm:col-span-3 dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                />
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  aria-label="Duration in seconds"
                  className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 font-mono text-xs text-[#171715] sm:col-span-1 dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9] sm:col-span-2"
                >
                  Save Idea
                </button>
              </form>
            )}
          </div>

          {filteredEpisodes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E3DC] bg-white p-8 text-center text-sm text-[#5F5E5A] dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#A3A199]">
              No Pixel Cortex episodes match the current filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredEpisodes.map((ep) => (
                <article
                  key={ep.episodeId}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-[#6D28D9] dark:text-[#C4B5FD]">
                        {ep.episodeId}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${STATUS_BADGE_STYLES[ep.status]}`}
                      >
                        {getStatusLabel(ep.status)}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {ep.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-[#EDE9FE] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#6D28D9] dark:bg-[#2E1F54] dark:text-[#C4B5FD]">
                        {ep.renderMode === "omni_flash_8bit" ? "v2 Omni Flash 8-Bit" : "v1 Pure Pixel"}
                      </span>
                      {ep.category && (
                        <span className="rounded bg-[#F3F2EE] px-1.5 py-0.5 text-[10px] font-medium text-[#5F5E5A] dark:bg-[#272336] dark:text-[#C5C2D4]">
                          {ep.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                      {ep.durationSec}s · {ep.audioSummary}
                    </p>
                    <p className="font-mono text-[11px] text-[#7A7872] dark:text-[#8E8C84]">
                      {ep.outputPath}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {ep.gdriveBackedUp ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#DCFCE7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#166534] dark:bg-[#14532D]/40 dark:text-[#86EFAC]">
                          <Cloud className="h-3 w-3" aria-hidden="true" />
                          Backed Up
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#92400E] dark:bg-[#451A03]/50 dark:text-[#FCD34D]">
                          Pending Backup
                        </span>
                      )}
                      {ep.gdriveUrl && (
                        <a
                          href={ep.gdriveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#6D28D9] hover:underline dark:text-[#C4B5FD]"
                        >
                          Drive
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {ep.backupNotes && (
                        <span className="text-[11px] text-[#7A7872] dark:text-[#8E8C84]">
                          {ep.backupNotes}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEpId(ep.episodeId);
                          onSelectTab("pc_storyboards");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DC] px-3 py-1.5 text-xs font-semibold text-[#171715] hover:border-[#7C3AED] hover:text-[#6D28D9] dark:border-[#2E2E2A] dark:text-[#F5F4EF] dark:hover:border-[#A78BFA]"
                      >
                        <Subtitles className="h-3.5 w-3.5" aria-hidden="true" />
                        Subtitles ({ep.beats.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEpId(ep.episodeId);
                          onSelectTab("pc_fb_copy");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        FB Copy
                      </button>
                    </div>
                    <select
                      aria-label={`Status for ${ep.title}`}
                      value={ep.status}
                      onChange={(e) =>
                        handleUpdateStatus(ep.episodeId, e.target.value as PixelCortexEpisodeStatus)
                      }
                      className="rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] px-2.5 py-1.5 text-xs font-medium text-[#171715] focus-visible:outline-2 focus-visible:outline-[#7C3AED] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                    >
                      {PIXEL_CORTEX_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "pc_storyboards" && (
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Mute-Readable English Subtitles — {selectedEp.episodeId}
              </h2>
              <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">{selectedEp.title}</p>
            </div>
            <select
              aria-label="Select Pixel Cortex episode"
              value={selectedEpId}
              onChange={(e) => setSelectedEpId(e.target.value)}
              className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
            >
              {episodes.map((e) => (
                <option key={e.episodeId} value={e.episodeId}>
                  {e.episodeId}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E3DC] text-xs font-semibold uppercase tracking-wider text-[#5F5E5A] dark:border-[#2E2E2A] dark:text-[#A3A199]">
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">Scene</th>
                  <th className="py-2 pr-3">Burned-In English Subtitle</th>
                  <th className="py-2 pr-3">Yellow Keywords</th>
                  <th className="py-2">Retro SFX Cue (No VO)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#2A2A26]">
                {selectedEp.beats.map((b) => (
                  <tr key={b.id} className="align-top">
                    <td className="py-3 pr-3 font-mono text-xs whitespace-nowrap text-[#6D28D9] dark:text-[#C4B5FD]">
                      {b.timeRange}
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#171715] dark:text-[#F5F4EF]">
                      {b.sceneTitle}
                      <div className="mt-0.5 text-[11px] font-normal text-[#7A7872] dark:text-[#8E8C84]">
                        {b.visualFocus}
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#171715] dark:text-[#F5F4EF]">
                      &ldquo;{b.subtitle}&rdquo;
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap gap-1">
                        {b.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="rounded bg-[#FEF08A] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#171715]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 text-xs text-[#5F5E5A] dark:text-[#A3A199]">{b.sfxCue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedEp.renderMode === "omni_flash_8bit" && (
            <div className="mt-5 flex flex-col gap-3 border-t border-[#E5E3DC] pt-4 dark:border-[#2E2E2A]">
              <h3 className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Google Omni Flash 8-Bit Prompts &amp; Identity Locks (3 × 10s · 9:16)
              </h3>
              {(selectedEp.visualIdentityRef || selectedEp.audioIdentityRef) && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {selectedEp.visualIdentityRef && (
                    <div className="rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-3 text-xs dark:border-[#2E2E2A] dark:bg-[#222220]">
                      <div className="mb-1 font-mono text-[11px] font-semibold uppercase text-[#6D28D9] dark:text-[#C4B5FD]">
                        Visual Identity Reference
                      </div>
                      <p className="text-[#3C3B37] dark:text-[#D5D3CA]">{selectedEp.visualIdentityRef}</p>
                    </div>
                  )}
                  {selectedEp.audioIdentityRef && (
                    <div className="rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-3 text-xs dark:border-[#2E2E2A] dark:bg-[#222220]">
                      <div className="mb-1 font-mono text-[11px] font-semibold uppercase text-[#6D28D9] dark:text-[#C4B5FD]">
                        Audio Identity Reference
                      </div>
                      <p className="text-[#3C3B37] dark:text-[#D5D3CA]">{selectedEp.audioIdentityRef}</p>
                    </div>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 gap-3">
                {selectedEp.beats.map((b) => (
                  <div
                    key={`${b.id}_prompts`}
                    className="rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] p-3 dark:border-[#2E2E2A] dark:bg-[#1E1D1B]"
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                        {b.sceneTitle} ({b.timeRange})
                      </span>
                      <div className="flex gap-2">
                        {b.imagePrompt && (
                          <button
                            type="button"
                            onClick={() => handleCopy(`${b.id}_img`, b.imagePrompt || "")}
                            className="inline-flex items-center gap-1 rounded border border-[#E5E3DC] bg-white px-2 py-1 text-[11px] font-semibold text-[#171715] hover:border-[#7C3AED] dark:border-[#2E2E2A] dark:bg-[#262522] dark:text-[#F5F4EF]"
                          >
                            {copiedId === `${b.id}_img` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            Image Prompt
                          </button>
                        )}
                        {b.videoPrompt && (
                          <button
                            type="button"
                            onClick={() => handleCopy(`${b.id}_vid`, b.videoPrompt || "")}
                            className="inline-flex items-center gap-1 rounded bg-[#7C3AED] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#6D28D9]"
                          >
                            {copiedId === `${b.id}_vid` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            Omni Video Prompt
                          </button>
                        )}
                      </div>
                    </div>
                    {b.imagePrompt && (
                      <p className="mb-1.5 text-xs text-[#3C3B37] dark:text-[#D5D3CA]">
                        <strong className="font-mono text-[11px]">IMAGE:</strong> {b.imagePrompt}
                      </p>
                    )}
                    {b.videoPrompt && (
                      <p className="text-xs text-[#3C3B37] dark:text-[#D5D3CA]">
                        <strong className="font-mono text-[11px]">VIDEO:</strong> {b.videoPrompt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === "pc_assets" && (
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Standardized Pure-Pixel Anatomy Library ({filteredAssets.length}/{PIXEL_CORTEX_ASSETS.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="search"
                value={assetQuery}
                onChange={(e) => setAssetQuery(e.target.value)}
                placeholder="Search ID, name, system..."
                className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
              <select
                aria-label="Filter asset category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              >
                <option value="all">All categories</option>
                <option value="character">character</option>
                <option value="body_part">body_part</option>
                <option value="anatomy">anatomy</option>
                <option value="cell">cell</option>
                <option value="process">process</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E3DC] text-xs font-semibold uppercase tracking-wider text-[#5F5E5A] dark:border-[#2E2E2A] dark:text-[#A3A199]">
                  <th className="py-2 pr-3">Asset ID</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">System</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Accuracy Tier</th>
                  <th className="py-2">Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#2A2A26]">
                {filteredAssets.map((a) => (
                  <tr key={a.assetId}>
                    <td className="py-2.5 pr-3 font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                      {a.assetId}
                    </td>
                    <td className="py-2.5 pr-3 text-[#171715] dark:text-[#F5F4EF]">{a.name}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[#5F5E5A] dark:text-[#A3A199]">{a.system}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[#5F5E5A] dark:text-[#A3A199]">{a.category}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs text-[#5F5E5A] dark:text-[#A3A199]">{a.accuracyTier}</td>
                    <td className="py-2.5">
                      <span className="rounded bg-[#F3F2EE] px-2 py-0.5 font-mono text-[11px] font-medium text-[#5F5E5A] dark:bg-[#272336] dark:text-[#C5C2D4]">
                        {a.approvalStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "pc_fb_copy" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {episodes.map((ep) => {
            const joinedCaption = ep.fbCopy.hookCaption
              .split(/\r?\n/)
              .map((ln) => ln.trim())
              .filter((ln) => ln.length > 0 && !/^(caption|hashtags)\s*:?$/i.test(ln))
              .map((ln) => ln.replace(/^(caption|hashtags)\s*:\s*/i, "").trim())
              .filter(Boolean)
              .join(" ")
              .replace(/\s+/g, " ")
              .trim();
            const firstSentenceMatch = joinedCaption.match(
              /^(.*?(?<!\bDr)(?<!\bMr)(?<!\bMrs)(?<!\bSt)[.!?])(?:\s+|$)/
            );
            const cleanCaption = (firstSentenceMatch ? firstSentenceMatch[1] : joinedCaption).trim();
            const nonFyp = ep.fbCopy.hashtags.filter((t) => t.trim().toLowerCase() !== "#fyp");
            const normalizedTags = [...nonFyp.slice(0, 4), "#fyp"];
            const fullCopy = `${cleanCaption}\n\n${normalizedTags.join(" ")}`;
            const isCopied = copiedId === ep.episodeId;
            return (
              <section
                key={ep.episodeId}
                className="flex flex-col gap-3 rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                      {ep.episodeId}
                    </span>
                    <h2 className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">{ep.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(ep.episodeId, fullCopy)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#7C3AED] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy FB Post
                      </>
                    )}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap rounded-lg border border-[#ECEAE4] bg-[#F7F6F2] p-3 font-sans text-xs leading-relaxed text-[#171715] dark:border-[#2E2E2A] dark:bg-[#111110] dark:text-[#E5E3DC]">
                  {fullCopy}
                </pre>
                {ep.fbCopy.altHook && (
                  <div className="flex flex-col gap-1.5 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#2E2E2A] dark:bg-[#141412]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
                        Alt Hook (for A/B test)
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(`${ep.episodeId}-alt`, ep.fbCopy.altHook)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5E3DC] bg-white px-2 py-1 text-[11px] font-semibold text-[#171715] hover:border-[#7C3AED] hover:text-[#6D28D9] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                      >
                        {copiedId === `${ep.episodeId}-alt` ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copy Alt Hook
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#171715] dark:text-[#E5E3DC]">
                      {ep.fbCopy.altHook}
                    </pre>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {activeTab === "pc_insights" && (
        <PageInsightsView brand="pixel_cortex" onSwitchBrand={onSwitchBrand} />
      )}
    </div>
  );
}
