"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  ExternalLink,
  FolderOpen,
  Mic,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { PixelCortexWorkspace } from "@/components/PixelCortexWorkspace";
import { PIXEL_CORTEX_EPISODES } from "@/data/pixelCortexData";
import {
  GDRIVE_ROOT_FOLDER_URL,
  SEEDED_TOPICS,
  TOPIC_SERIES_LIST,
  TOPIC_STATUS_OPTIONS,
  type StudioTopicItem,
  type TopicProductionStatus,
  type TopicSeriesCategory,
} from "@/data/topicsData";
import { parseApiJson } from "@/lib/safeJson";
import type { PixelCortexTab, StudioBrand } from "@/types";
import {
  TOPICS_STORAGE_KEY,
  computeTopicStats,
  createDefaultTopicsEnvelope,
  filterTopics,
  formatFbPostText,
  formatTopicDate,
  formatTopicsForPrompt,
  getUpcomingFbSchedule,
  normalizeDriveUrl,
  normalizeStoredTopicsEnvelope,
  slugifyTopicId,
  type StoredTopicsEnvelope,
  type TopicBackupFilter,
  type TopicSortOrder,
  type TopicStatusFilter,
} from "@/lib/topicsTracker";

interface TopicsTableViewProps {
  onOpenInStudio: (topicTitle: string) => void;
}

interface TopicFormDraft {
  editingId: string | null;
  title: string;
  series: TopicSeriesCategory;
  durationLabel: string;
  voiceFile: string;
  status: TopicProductionStatus;
  gdriveBackedUp: boolean;
  gdriveUrl: string;
  notes: string;
}

const EMPTY_FORM_DRAFT: TopicFormDraft = {
  editingId: null,
  title: "",
  series: "Kultura ng Pilipinas",
  durationLabel: "",
  voiceFile: "",
  status: "idea",
  gdriveBackedUp: false,
  gdriveUrl: "",
  notes: "",
};

const SSR_DEFAULT_ENVELOPE: StoredTopicsEnvelope =
  createDefaultTopicsEnvelope(SEEDED_TOPICS);

const SERIES_BADGE_STYLES: Record<TopicSeriesCategory, string> = {
  "Kultura ng Pilipinas":
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/50",
  "Kasaysayan ng Pilipinas":
    "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800/50",
  "Mga Henyo ng Pilipinas":
    "bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-800/50",
  "Mga Alamat":
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800/50",
  "Kultura ng Mundo":
    "bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950/40 dark:text-cyan-200 dark:border-cyan-800/50",
  "Channel Intro":
    "bg-[#FDF3F0] text-[#B8391B] border-[#F2CFC5] dark:bg-[#2F1D18] dark:text-[#F49A83] dark:border-[#5C3126]",
};

export function TopicsTableView({ onOpenInStudio }: TopicsTableViewProps) {
  const hasHydratedRef = useRef(false);
  const formPanelRef = useRef<HTMLDivElement | null>(null);

  const [topicGroup, setTopicGroup] = useState<StudioBrand>("system_shapers");
  const [pixelSubTab, setPixelSubTab] = useState<PixelCortexTab>("pc_episodes");
  const [envelope, setEnvelope] = useState<StoredTopicsEnvelope>(
    SSR_DEFAULT_ENVELOPE
  );
  const [search, setSearch] = useState("");
  const [seriesFilter, setSeriesFilter] = useState<TopicSeriesCategory | "all">(
    "all"
  );
  const [backupFilter, setBackupFilter] = useState<TopicBackupFilter>("all");
  const [statusFilter, setStatusFilter] = useState<TopicStatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<TopicSortOrder>("latest");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formDraft, setFormDraft] = useState<TopicFormDraft>(EMPTY_FORM_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dataSource, setDataSource] = useState<"gsheet" | "seed">("seed");
  const [isSyncing, setIsSyncing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAllTopics, setCopiedAllTopics] = useState(false);

  const syncFromApi = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/topics", { cache: "no-store" });
      if (!res.ok) return;
      const { data: payload } = await parseApiJson<{
        source?: "gsheet" | "seed";
        topics?: StudioTopicItem[];
      }>(res, "topics sync");
      if (!payload) return;
      if (payload.source) {
        setDataSource(payload.source);
      }
      if (Array.isArray(payload.topics) && payload.topics.length > 0) {
        if (payload.source === "gsheet") {
          setEnvelope((prev) => ({
            version: 1,
            topics: payload.topics!,
            deletedSeedIds: prev.deletedSeedIds,
          }));
        } else {
          setEnvelope((prev) =>
            normalizeStoredTopicsEnvelope(prev, payload.topics!)
          );
        }
      }
    } catch {
      // Keep local envelope on network error
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const persistRemoteMutation = useCallback(
    async (payload: { action: "upsert" | "delete"; topic?: StudioTopicItem; id?: string }) => {
      try {
        await fetch("/api/topics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } catch {
        // Local storage already holds the change
      }
    },
    []
  );

  // Hydrate persisted topics from localStorage once on mount, then pull live Google Sheet DB if configured
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(TOPICS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        setEnvelope(normalizeStoredTopicsEnvelope(parsed, SEEDED_TOPICS));
      } else {
        setEnvelope(createDefaultTopicsEnvelope(SEEDED_TOPICS));
      }
    } catch {
      setEnvelope(createDefaultTopicsEnvelope(SEEDED_TOPICS));
    }
    hasHydratedRef.current = true;
    void syncFromApi();
  }, [syncFromApi]);

  // Persist updates after hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      window.localStorage.setItem(TOPICS_STORAGE_KEY, JSON.stringify(envelope));
    } catch {
      // Ignore storage quota errors
    }
  }, [envelope]);

  const stats = useMemo(
    () => computeTopicStats(envelope.topics),
    [envelope.topics]
  );

  const seriesCounts = useMemo(() => {
    const counts = new Map<TopicSeriesCategory, number>();
    for (const s of TOPIC_SERIES_LIST) counts.set(s, 0);
    for (const item of envelope.topics) {
      counts.set(item.series, (counts.get(item.series) ?? 0) + 1);
    }
    return counts;
  }, [envelope.topics]);

  const filteredTopics = useMemo(
    () =>
      filterTopics(envelope.topics, {
        search,
        series: seriesFilter,
        backupFilter,
        statusFilter,
        sortOrder,
      }),
    [envelope.topics, search, seriesFilter, backupFilter, statusFilter, sortOrder]
  );

  const upcomingSchedule = useMemo(
    () => getUpcomingFbSchedule(envelope.topics),
    [envelope.topics]
  );

  const hasActiveFilters =
    search.trim().length > 0 ||
    seriesFilter !== "all" ||
    backupFilter !== "all" ||
    statusFilter !== "all";

  const handleOpenAddForm = () => {
    setFormError(null);
    setFormDraft(EMPTY_FORM_DRAFT);
    setIsFormOpen(true);
    setConfirmReset(false);
  };

  const handleOpenEditForm = (item: StudioTopicItem) => {
    setFormError(null);
    setFormDraft({
      editingId: item.id,
      title: item.title,
      series: item.series,
      durationLabel: item.durationLabel,
      voiceFile: item.voiceFile,
      status: item.status,
      gdriveBackedUp: item.gdriveBackedUp,
      gdriveUrl: item.gdriveUrl,
      notes: item.notes,
    });
    setIsFormOpen(true);
    setConfirmReset(false);
    formPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = formDraft.title.trim();
    if (!cleanTitle) {
      setFormError("Topic title is required.");
      return;
    }

    const rawUrl = formDraft.gdriveUrl.trim();
    const validUrl = normalizeDriveUrl(rawUrl);
    if (rawUrl && !validUrl) {
      setFormError("Google Drive link must start with https:// or http://");
      return;
    }

    const now = Date.now();
    if (formDraft.editingId) {
      let updatedItem: StudioTopicItem | null = null;
      setEnvelope((prev) => ({
        ...prev,
        topics: prev.topics.map((item) => {
          if (item.id !== formDraft.editingId) return item;
          updatedItem = {
            ...item,
            title: cleanTitle,
            series: formDraft.series,
            durationLabel: formDraft.durationLabel.trim(),
            voiceFile: formDraft.voiceFile.trim(),
            status: formDraft.status,
            gdriveBackedUp: formDraft.gdriveBackedUp,
            gdriveUrl: validUrl,
            notes: formDraft.notes.trim(),
            updatedAtMs: now,
          };
          return updatedItem;
        }),
      }));
      if (updatedItem) {
        void persistRemoteMutation({ action: "upsert", topic: updatedItem });
      }
    } else {
      let createdItem: StudioTopicItem | null = null;
      setEnvelope((prev) => {
        const existingIds = new Set(prev.topics.map((item) => item.id));
        const newId = slugifyTopicId(cleanTitle, existingIds);
        createdItem = {
          id: newId,
          title: cleanTitle,
          series: formDraft.series,
          durationLabel: formDraft.durationLabel.trim(),
          voiceFile: formDraft.voiceFile.trim(),
          status: formDraft.status,
          gdriveBackedUp: formDraft.gdriveBackedUp,
          gdriveUrl: validUrl,
          notes: formDraft.notes.trim(),
          isSeeded: false,
          createdAtMs: now,
          updatedAtMs: now,
        };
        return {
          ...prev,
          topics: [createdItem, ...prev.topics],
        };
      });
      if (createdItem) {
        void persistRemoteMutation({ action: "upsert", topic: createdItem });
      }
    }

    setFormError(null);
    setIsFormOpen(false);
    setFormDraft(EMPTY_FORM_DRAFT);
  };

  const handleToggleBackup = (id: string) => {
    const now = Date.now();
    let updatedItem: StudioTopicItem | null = null;
    setEnvelope((prev) => ({
      ...prev,
      topics: prev.topics.map((item) => {
        if (item.id !== id) return item;
        updatedItem = {
          ...item,
          gdriveBackedUp: !item.gdriveBackedUp,
          updatedAtMs: now,
        };
        return updatedItem;
      }),
    }));
    if (updatedItem) {
      void persistRemoteMutation({ action: "upsert", topic: updatedItem });
    }
  };

  const handleStatusChange = (id: string, status: TopicProductionStatus) => {
    const now = Date.now();
    let updatedItem: StudioTopicItem | null = null;
    setEnvelope((prev) => ({
      ...prev,
      topics: prev.topics.map((item) => {
        if (item.id !== id) return item;
        updatedItem = {
          ...item,
          status,
          updatedAtMs: now,
        };
        return updatedItem;
      }),
    }));
    if (updatedItem) {
      void persistRemoteMutation({ action: "upsert", topic: updatedItem });
    }
  };

  const handleCopyAllTopics = async () => {
    try {
      await navigator.clipboard.writeText(formatTopicsForPrompt(envelope.topics));
      setCopiedAllTopics(true);
      window.setTimeout(() => {
        setCopiedAllTopics(false);
      }, 2000);
    } catch {
      // Ignore clipboard permission failures
    }
  };

  const handleCopyFbPost = async (item: StudioTopicItem) => {
    try {
      await navigator.clipboard.writeText(formatFbPostText(item));
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard permission failures
    }
  };

  const handleDeleteTopic = (item: StudioTopicItem) => {
    setEnvelope((prev) => {
      const nextDeleted =
        item.isSeeded && !prev.deletedSeedIds.includes(item.id)
          ? [...prev.deletedSeedIds, item.id]
          : prev.deletedSeedIds;
      return {
        ...prev,
        topics: prev.topics.filter((t) => t.id !== item.id),
        deletedSeedIds: nextDeleted,
      };
    });
    void persistRemoteMutation({ action: "delete", id: item.id });
    if (formDraft.editingId === item.id) {
      setIsFormOpen(false);
      setFormDraft(EMPTY_FORM_DRAFT);
    }
  };

  const handleResetDefaults = () => {
    setEnvelope(createDefaultTopicsEnvelope(SEEDED_TOPICS));
    setSearch("");
    setSeriesFilter("all");
    setBackupFilter("all");
    setStatusFilter("all");
    setSortOrder("latest");
    setIsFormOpen(false);
    setFormDraft(EMPTY_FORM_DRAFT);
    setConfirmReset(false);
  };

  const clearFilters = () => {
    setSearch("");
    setSeriesFilter("all");
    setBackupFilter("all");
    setStatusFilter("all");
    setSortOrder("latest");
  };

  return (
    <div className="space-y-6">
      {/* Separate Brand Groups Switcher (System Shapers vs. Pixel Cortex) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E3DC] bg-white px-4 py-3 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[#5F5E5A] uppercase dark:text-[#A3A199]">
            Topic Group
          </span>
          <div
            role="tablist"
            aria-label="Topics brand groups"
            className="inline-flex rounded-xl border border-[#E5E3DC] bg-[#F7F6F2] p-1 dark:border-[#2E2E2A] dark:bg-[#111110]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={topicGroup === "system_shapers"}
              onClick={() => setTopicGroup("system_shapers")}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                topicGroup === "system_shapers"
                  ? "bg-white text-[#171715] shadow-xs dark:bg-[#222220] dark:text-[#F5F4EF]"
                  : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              }`}
            >
              <span>System Shapers</span>
              <span className="rounded-full bg-[#FDF3F0] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#D94826] dark:bg-[#2F1D18] dark:text-[#F49A83]">
                {envelope.topics.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={topicGroup === "pixel_cortex"}
              onClick={() => {
                setTopicGroup("pixel_cortex");
                setPixelSubTab("pc_episodes");
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                topicGroup === "pixel_cortex"
                  ? "bg-white text-[#171715] shadow-xs dark:bg-[#222220] dark:text-[#F5F4EF]"
                  : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              }`}
            >
              <span>Pixel Cortex</span>
              <span className="rounded-full bg-indigo-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {PIXEL_CORTEX_EPISODES.length}
              </span>
            </button>
          </div>
        </div>
        <span className="font-mono text-[11px] text-[#8E8C84] dark:text-[#73726B]">
          {topicGroup === "system_shapers"
            ? "3D Stickman · Tagalog VO · Isolated Group"
            : "16-bit Pure Pixel · Zero VO · Isolated Group"}
        </span>
      </div>

      {topicGroup === "pixel_cortex" ? (
        <PixelCortexWorkspace
          activeTab={pixelSubTab}
          onSelectTab={setPixelSubTab}
        />
      ) : (
        <>
      {/* Header */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[#E5E3DC] bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-xl font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF]">
              Topics, FB Schedule &amp; Drive DB
            </h1>
            <span className="rounded-full border border-[#E5E3DC] bg-[#F9F8F5] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#5F5E5A] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199]">
              SYSTEM SHAPERS
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                dataSource === "gsheet"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-[#E5E3DC] bg-[#F9F8F5] text-[#5F5E5A] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199]"
              }`}
            >
              <Database className="h-3 w-3" aria-hidden="true" />
              <span>{dataSource === "gsheet" ? "Google Sheet DB" : "Synced Catalog"}</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-[#5F5E5A] dark:text-[#A3A199]">
            All episodes, unproduced voiceovers, Drive backups, and 12 PM / 6 PM PHT Facebook Reels schedule.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyAllTopics()}
            title="Copy all topics formatted for ChatGPT / AI memory"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-semibold text-[#171715] transition-colors hover:border-[#D94826] hover:text-[#D94826] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#E85D3B] dark:hover:text-[#E85D3B]"
          >
            {copiedAllTopics ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Copied ({envelope.topics.length})</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Topics</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void syncFromApi()}
            disabled={isSyncing}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-semibold text-[#171715] transition-colors hover:border-[#171715] disabled:opacity-60 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#A3A199]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{isSyncing ? "Syncing..." : "Refresh"}</span>
          </button>

          <a
            href={GDRIVE_ROOT_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 text-xs font-semibold text-[#171715] transition-colors hover:border-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#A3A199]"
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open GDrive Root</span>
            <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
          </a>

          {confirmReset ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 dark:border-amber-800 dark:bg-amber-950/40">
              <button
                type="button"
                onClick={handleResetDefaults}
                className="rounded px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:text-amber-200 dark:hover:bg-amber-900/50"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded px-2 py-1 text-xs font-medium text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-semibold text-[#5F5E5A] transition-colors hover:border-[#171715] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:border-[#F5F4EF] dark:hover:text-[#F5F4EF]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Defaults</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenAddForm}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#D94826] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE3B1C] dark:bg-[#E85D3B] dark:hover:bg-[#D94826]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Topic</span>
          </button>
        </div>
      </section>

      {/* 4-Card KPI Strip */}
      <section
        aria-label="Topic backup metrics"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">
            Total Topics
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
            {stats.total}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">
            Backed Up on GDrive
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {stats.backedUp}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">
            Pending Backup
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
            {stats.pendingBackup}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">
              Backup Coverage
            </p>
            <span className="font-mono text-sm font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
              {stats.backupPercent}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#ECEAE4] dark:bg-[#2E2E2A]">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
              style={{ width: `${stats.backupPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Upcoming Facebook Reels Schedule Strip (12:00 PM & 6:00 PM PHT Slots) */}
      <section
        aria-label="Upcoming Facebook Reels Schedule"
        className="rounded-2xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#D94826] dark:text-[#E85D3B]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[#171715] dark:text-[#F5F4EF]">
              FB Reels Auto-Schedule Queue
            </h2>
            <span className="rounded-full bg-[#FDF3F0] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#B8391B] dark:bg-[#2F1D18] dark:text-[#F49A83]">
              12:00 PM &amp; 6:00 PM PHT
            </span>
          </div>
          <span className="font-mono text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            {upcomingSchedule.length} scheduled · {stats.pendingApprovalCount} pending approval
          </span>
        </div>

        {upcomingSchedule.length === 0 ? (
          <p className="mt-2 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            No Reels scheduled yet. Run <code className="rounded bg-[#F4F2EC] px-1.5 py-0.5 font-mono text-[11px] text-[#171715] dark:bg-[#262623] dark:text-[#E5E3DC]">approve-episode.ps1 -Slug &lt;episode&gt;</code> after reviewing a render to auto-fill the next open 12:00 PM or 6:00 PM PHT slot.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {upcomingSchedule.slice(0, 6).map((slot) => (
              <div
                key={slot.id}
                className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-1.5 text-xs dark:border-sky-800/50 dark:bg-sky-950/30"
              >
                <span className="font-mono font-semibold text-sky-900 dark:text-sky-200">
                  {slot.fbScheduledLabel || "Scheduled"}
                </span>
                <span className="text-[#5F5E5A] dark:text-[#A3A199]">•</span>
                <span className="max-w-[200px] truncate font-medium text-[#171715] dark:text-[#F5F4EF]">
                  {slot.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Inline Add / Edit Form Panel */}
      {isFormOpen && (
        <section
          ref={formPanelRef}
          aria-label={formDraft.editingId ? "Edit topic" : "Add new topic"}
          className="rounded-2xl border border-[#D94826]/40 bg-white p-5 shadow-sm dark:border-[#E85D3B]/40 dark:bg-[#1A1A18]"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#171715] dark:text-[#F5F4EF]">
              {formDraft.editingId ? "Edit Topic" : "Add New Topic"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                setFormError(null);
              }}
              aria-label="Close topic form"
              className="rounded-lg p-1.5 text-[#5F5E5A] hover:bg-[#F3F1EC] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {formError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {formError}
            </div>
          )}

          <form onSubmit={handleSaveForm} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Topic Title *
              </label>
              <input
                type="text"
                value={formDraft.title}
                onChange={(e) =>
                  setFormDraft((d) => ({ ...d, title: e.target.value }))
                }
                placeholder="e.g., Bakit Walang Ubas sa Alamat ng..."
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 text-sm text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:focus:border-[#E85D3B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Series / Playlist
              </label>
              <select
                value={formDraft.series}
                onChange={(e) =>
                  setFormDraft((d) => ({
                    ...d,
                    series: e.target.value as TopicSeriesCategory,
                  }))
                }
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-2.5 text-sm text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              >
                {TOPIC_SERIES_LIST.map((series) => (
                  <option key={series} value={series}>
                    {series}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Duration
              </label>
              <input
                type="text"
                value={formDraft.durationLabel}
                onChange={(e) =>
                  setFormDraft((d) => ({ ...d, durationLabel: e.target.value }))
                }
                placeholder="e.g., 75s"
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 font-mono text-sm text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Voice MP3 Filename
              </label>
              <input
                type="text"
                value={formDraft.voiceFile}
                onChange={(e) =>
                  setFormDraft((d) => ({ ...d, voiceFile: e.target.value }))
                }
                placeholder="e.g., Topic_Name.mp3"
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 font-mono text-sm text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Production Status
              </label>
              <select
                value={formDraft.status}
                onChange={(e) =>
                  setFormDraft((d) => ({
                    ...d,
                    status: e.target.value as TopicProductionStatus,
                  }))
                }
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-2.5 text-sm text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              >
                {TOPIC_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Google Drive Folder URL
              </label>
              <input
                type="url"
                value={formDraft.gdriveUrl}
                onChange={(e) =>
                  setFormDraft((d) => ({ ...d, gdriveUrl: e.target.value }))
                }
                placeholder="https://drive.google.com/drive/folders/..."
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 font-mono text-xs text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                <input
                  type="checkbox"
                  checked={formDraft.gdriveBackedUp}
                  onChange={(e) =>
                    setFormDraft((d) => ({
                      ...d,
                      gdriveBackedUp: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-[#E5E3DC] accent-[#D94826]"
                />
                <span>Backed up on Google Drive</span>
              </label>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Notes
              </label>
              <input
                type="text"
                value={formDraft.notes}
                onChange={(e) =>
                  setFormDraft((d) => ({ ...d, notes: e.target.value }))
                }
                placeholder="Verification count, upload reminders, or scene notes"
                className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 text-sm text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setFormError(null);
                }}
                className="h-9 rounded-lg border border-[#E5E3DC] bg-white px-4 text-xs font-semibold text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-[#D94826] px-4 text-xs font-semibold text-white hover:bg-[#BE3B1C] dark:bg-[#E85D3B] dark:hover:bg-[#D94826]"
              >
                {formDraft.editingId ? "Save Changes" : "Add Topic"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filters */}
      <section className="space-y-3 rounded-2xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F5E5A] dark:text-[#A3A199]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topic, MP3 file, or notes..."
              aria-label="Search topics"
              className="h-9 w-full rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] pl-9 pr-8 text-sm text-[#171715] placeholder:text-[#8A8880] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:placeholder:text-[#73716A] dark:focus:border-[#E85D3B]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Sort topics by date"
              className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] p-0.5 dark:border-[#2E2E2A] dark:bg-[#222220]"
            >
              <button
                type="button"
                onClick={() => setSortOrder("latest")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  sortOrder === "latest"
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                <ArrowDownWideNarrow className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Latest to Oldest</span>
              </button>
              <button
                type="button"
                onClick={() => setSortOrder("oldest")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  sortOrder === "oldest"
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                <ArrowUpNarrowWide className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Oldest to Latest</span>
              </button>
            </div>

            <div
              role="group"
              aria-label="Filter by Google Drive backup status"
              className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] p-0.5 dark:border-[#2E2E2A] dark:bg-[#222220]"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "backed_up", label: "Backed Up" },
                  { id: "not_backed_up", label: "Not Backed Up" },
                ] as { id: TopicBackupFilter; label: string }[]
              ).map((opt) => {
                const active = backupFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBackupFilter(opt.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All Statuses" },
              { id: "pending_approval", label: `Pending Approval (${stats.pendingApprovalCount})` },
              { id: "scheduled", label: `Scheduled on FB (${stats.scheduledCount})` },
              { id: "approved", label: "Approved / Published" },
              { id: "voiced_only", label: "Unproduced / Voice Only" },
            ] as { id: TopicStatusFilter; label: string }[]
          ).map((opt) => {
            const active = statusFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#171715] bg-[#171715] text-white dark:border-[#F5F4EF] dark:bg-[#F5F4EF] dark:text-[#171715]"
                    : "border-[#E5E3DC] bg-[#F9F8F5] text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Series Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSeriesFilter("all")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              seriesFilter === "all"
                ? "border-[#D94826] bg-[#D94826] text-white dark:border-[#E85D3B] dark:bg-[#E85D3B]"
                : "border-[#E5E3DC] bg-[#F9F8F5] text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
            }`}
          >
            All ({envelope.topics.length})
          </button>
          {TOPIC_SERIES_LIST.map((series) => {
            const active = seriesFilter === series;
            const count = seriesCounts.get(series) ?? 0;
            return (
              <button
                key={series}
                type="button"
                onClick={() => setSeriesFilter(series)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#D94826] bg-[#D94826] text-white dark:border-[#E85D3B] dark:bg-[#E85D3B]"
                    : "border-[#E5E3DC] bg-[#F9F8F5] text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                {series} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Topics Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5E3DC] bg-white dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        {filteredTopics.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#171715] dark:text-[#F5F4EF]">
              No topics match your current filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 inline-flex h-8 items-center rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-3 text-xs font-semibold text-[#171715] hover:border-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E3DC] bg-[#F9F8F5] text-xs font-semibold uppercase tracking-wider text-[#5F5E5A] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199]">
                  <th className="w-12 px-4 py-3 text-center">#</th>
                  <th className="min-w-[260px] px-4 py-3">Topic / Episode</th>
                  <th className="min-w-[175px] px-4 py-3">Series</th>
                  <th className="w-24 px-4 py-3">Duration</th>
                  <th className="w-32 px-4 py-3">Date</th>
                  <th className="w-36 px-4 py-3">Status</th>
                  <th className="min-w-[215px] px-4 py-3">Google Drive Backup</th>
                  <th className="w-32 px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#2E2E2A]">
                {filteredTopics.map((item, idx) => {
                  const validDriveUrl = normalizeDriveUrl(item.gdriveUrl);
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#FAF9F6] dark:hover:bg-[#20201D]"
                    >
                      <td className="px-4 py-3.5 text-center font-mono text-xs tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#171715] dark:text-[#F5F4EF]">
                            {item.title}
                          </span>
                          {(item.qaOverall != null || item.qaHook != null) && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-violet-800 dark:border-violet-800/50 dark:bg-violet-950/40 dark:text-violet-200">
                              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                              <span>
                                QA {item.qaOverall ?? "—"} · Hook {item.qaHook ?? "—"}
                              </span>
                            </span>
                          )}
                        </div>
                        {item.fbScheduledLabel && (
                          <div className="mt-1 inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-800 dark:border-sky-800/50 dark:bg-sky-950/40 dark:text-sky-200">
                            <CalendarClock className="h-3 w-3" aria-hidden="true" />
                            <span>FB: {item.fbScheduledLabel}</span>
                          </div>
                        )}
                        {(item.voiceFile || item.notes) && (
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                            {item.voiceFile && (
                              <span className="rounded bg-[#F4F2EC] px-1.5 py-0.5 font-mono text-[11px] text-[#171715] dark:bg-[#262623] dark:text-[#E5E3DC]">
                                {item.voiceFile}
                              </span>
                            )}
                            {item.notes && <span>{item.notes}</span>}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
                            SERIES_BADGE_STYLES[item.series]
                          }`}
                        >
                          {item.series}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#171715] dark:text-[#F5F4EF]">
                        {item.durationLabel || "—"}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs tabular-nums whitespace-nowrap text-[#5F5E5A] dark:text-[#A3A199]">
                        {formatTopicDate(item.createdAtMs)}
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Production status for ${item.title}`}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(
                              item.id,
                              e.target.value as TopicProductionStatus
                            )
                          }
                          className="h-8 rounded-lg border border-[#E5E3DC] bg-[#F9F8F5] px-2 text-xs font-medium text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                        >
                          {TOPIC_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleBackup(item.id)}
                            title="Click to toggle Google Drive backup status"
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                              item.gdriveBackedUp
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
                                : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
                            }`}
                          >
                            {item.gdriveBackedUp ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Backed Up</span>
                              </>
                            ) : (
                              <>
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Pending</span>
                              </>
                            )}
                          </button>

                          {validDriveUrl ? (
                            <a
                              href={validDriveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#D94826] hover:underline dark:text-[#E85D3B]"
                            >
                              <span>Open Folder</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenEditForm(item)}
                              className="text-xs font-medium text-[#5F5E5A] underline-offset-2 hover:text-[#171715] hover:underline dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                            >
                              Add link
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => void handleCopyFbPost(item)}
                            title="Copy Facebook caption, description & hashtags"
                            aria-label={`Copy Facebook post for ${item.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E3DC] bg-white px-2 text-xs font-semibold text-[#171715] hover:border-sky-600 hover:text-sky-700 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-sky-400 dark:hover:text-sky-300"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>FB</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenInStudio(item.title)}
                            title="Load title into Studio"
                            aria-label={`Load ${item.title} into Studio`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E3DC] bg-white px-2 text-xs font-semibold text-[#171715] hover:border-[#D94826] hover:text-[#D94826] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#E85D3B] dark:hover:text-[#E85D3B]"
                          >
                            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Studio</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditForm(item)}
                            title="Edit topic"
                            aria-label={`Edit ${item.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5F5E5A] hover:bg-[#F3F1EC] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTopic(item)}
                            title="Delete topic"
                            aria-label={`Delete ${item.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#5F5E5A] hover:bg-red-50 hover:text-red-700 dark:text-[#A3A199] dark:hover:bg-red-950/40 dark:hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}
