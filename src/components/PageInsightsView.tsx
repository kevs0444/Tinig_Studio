"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { AdvancedInsightsCharts } from "@/components/AdvancedInsightsCharts";
import { ChartActionBar, copyTextWithFallback } from "@/components/ChartActionBar";
import { InsightsChart } from "@/components/InsightsChart";
import {
  CONTENT_POSTS_STORAGE_KEYS,
  INSIGHTS_DRIVE_FOLDER_URLS,
  INSIGHTS_REPORT_LABELS,
  INSIGHTS_SHEET_TABS,
  INSIGHTS_STORAGE_KEYS,
  getSeededContentPostsForBrand,
  getSeededInsightsForBrand,
} from "@/data/insightsData";
import {
  buildFullAiInsightsReport,
  buildFullInsightsJson,
  buildFullWorkbookSheets,
  formatTimeSeriesForAi,
  timeSeriesToSheet,
} from "@/lib/insightsAiExport";
import {
  aggregateInsightRows,
  computeAggregatedKpis,
  decodeCsvBuffer,
  filterInsightsByRange,
  formatShortDateLabel,
  listAvailableMetrics,
  mergeContentPosts,
  mergeInsightRows,
  parseMetaInsightsCsv,
  serializeAggregatedInsightsCsv,
} from "@/lib/metaInsightsCsv";
import { downloadTextFile, downloadXlsxFile } from "@/lib/xlsxExport";
import { parseApiJson } from "@/lib/safeJson";
import type {
  ContentPostInsight,
  InsightChartMode,
  InsightGranularity,
  InsightRangePreset,
  PageInsightRow,
  ParsedMetaCsvResult,
  StudioBrand,
} from "@/types";

interface PageInsightsViewProps {
  brand: StudioBrand;
  onSwitchBrand?: (brand: StudioBrand) => void;
}

interface StagedCsvUpload {
  id: string;
  filename: string;
  targetBrand: StudioBrand;
  parsed: ParsedMetaCsvResult;
}

interface SaveResultBanner {
  targetBrand: StudioBrand;
  metric: string;
  inserted: number;
  updated: number;
  persisted: "gsheet" | "local_only";
  driveBackedUp: boolean;
  driveFileUrl?: string;
  warning?: string;
}

const BRAND_META: Record<
  StudioBrand,
  {
    name: string;
    subtitle: string;
    sheetTab: string;
    driveFolderLabel: string;
  }
> = {
  system_shapers: {
    name: "System Shapers",
    subtitle: "3D Stickman · Tagalog FB Reels",
    sheetTab: INSIGHTS_SHEET_TABS.system_shapers,
    driveFolderLabel: "Stickman Productions / Insights-Backups",
  },
  pixel_cortex: {
    name: "Pixel Cortex",
    subtitle: "16-Bit Pure Pixel · Zero-VO English Science",
    sheetTab: INSIGHTS_SHEET_TABS.pixel_cortex,
    driveFolderLabel: "Pixel Productions / Insights-Backups",
  },
};

const RANGE_OPTIONS: { id: InsightRangePreset; label: string }[] = [
  { id: "7d", label: "7D" },
  { id: "14d", label: "14D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "this_month", label: "This Month" },
  { id: "last_month", label: "Last Month" },
  { id: "ytd", label: "YTD" },
  { id: "all", label: "All" },
  { id: "custom", label: "Custom" },
];

const GRANULARITY_OPTIONS: { id: InsightGranularity; label: string }[] = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

function readStoredInsights(brand: StudioBrand): PageInsightRow[] {
  const seeded = getSeededInsightsForBrand(brand);
  if (typeof window === "undefined") return seeded;
  try {
    const raw = window.localStorage.getItem(INSIGHTS_STORAGE_KEYS[brand]);
    if (!raw) return seeded;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return seeded;
    const valid = parsed.filter(
      (r): r is PageInsightRow =>
        Boolean(r) &&
        typeof r === "object" &&
        typeof (r as PageInsightRow).date === "string" &&
        typeof (r as PageInsightRow).metric === "string" &&
        typeof (r as PageInsightRow).value === "number"
    );
    return mergeInsightRows(seeded, valid).merged;
  } catch {
    return seeded;
  }
}

function writeStoredInsights(brand: StudioBrand, rows: PageInsightRow[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INSIGHTS_STORAGE_KEYS[brand], JSON.stringify(rows));
  } catch {
    // Ignore quota failures
  }
}

function readStoredContentPosts(brand: StudioBrand): ContentPostInsight[] {
  const seeded = getSeededContentPostsForBrand(brand);
  if (typeof window === "undefined") return seeded;
  try {
    const raw = window.localStorage.getItem(CONTENT_POSTS_STORAGE_KEYS[brand]);
    if (!raw) return seeded;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return seeded;
    const valid = parsed.filter(
      (p): p is ContentPostInsight =>
        Boolean(p) &&
        typeof p === "object" &&
        typeof (p as ContentPostInsight).postId === "string" &&
        typeof (p as ContentPostInsight).publishDate === "string"
    );
    return mergeContentPosts(seeded, valid).merged;
  } catch {
    return seeded;
  }
}

function writeStoredContentPosts(brand: StudioBrand, posts: ContentPostInsight[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONTENT_POSTS_STORAGE_KEYS[brand], JSON.stringify(posts));
  } catch {
    // Ignore quota failures
  }
}

export function PageInsightsView({ brand, onSwitchBrand }: PageInsightsViewProps) {
  const isPixelCortex = brand === "pixel_cortex";
  const brandMeta = BRAND_META[brand];

  const [rows, setRows] = useState<PageInsightRow[]>(() => getSeededInsightsForBrand(brand));
  const [contentPosts, setContentPosts] = useState<ContentPostInsight[]>(() =>
    getSeededContentPostsForBrand(brand)
  );
  const [dataSource, setDataSource] = useState<"gsheet" | "seed">("seed");
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);
  const [sheetWarning, setSheetWarning] = useState<string | null>(null);

  const [selectedMetric, setSelectedMetric] = useState<string>("Views");
  const [range, setRange] = useState<InsightRangePreset>("30d");
  const [granularity, setGranularity] = useState<InsightGranularity>("daily");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");
  const [chartMode, setChartMode] = useState<InsightChartMode>("area");
  const [showMovingAvg, setShowMovingAvg] = useState(true);
  const [showAverageLine, setShowAverageLine] = useState(true);
  const [tableSortDesc, setTableSortDesc] = useState(true);
  const [fullCopied, setFullCopied] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  const [dragHoverTarget, setDragHoverTarget] = useState<StudioBrand | null>(null);
  const [stagedUploads, setStagedUploads] = useState<StagedCsvUpload[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveBanner, setSaveBanner] = useState<SaveResultBanner | null>(null);

  const ssFileInputRef = useRef<HTMLInputElement | null>(null);
  const pcFileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchFromSheet = useCallback(async () => {
    setIsLoadingSheet(true);
    setSheetWarning(null);
    try {
      const res = await fetch(
        `/api/insights?brand=${encodeURIComponent(brand)}&includePosts=1`,
        {
          cache: "no-store",
        }
      );
      const { data, fallbackError } = await parseApiJson<{
        ok?: boolean;
        source?: "gsheet" | "seed";
        rows?: PageInsightRow[];
        posts?: ContentPostInsight[];
        warning?: string;
        error?: string;
      }>(res, "loading page insights");

      if (!res.ok || !data?.ok || !Array.isArray(data.rows)) {
        throw new Error(data?.error || fallbackError || `HTTP ${res.status}`);
      }

      const localRows = readStoredInsights(brand);
      const merged =
        data.source === "gsheet"
          ? mergeInsightRows(localRows, data.rows).merged
          : localRows;

      setRows(merged);
      writeStoredInsights(brand, merged);

      const localPosts = readStoredContentPosts(brand);
      const mergedPosts =
        data.source === "gsheet" && Array.isArray(data.posts) && data.posts.length > 0
          ? mergeContentPosts(localPosts, data.posts).merged
          : localPosts;
      setContentPosts(mergedPosts);
      writeStoredContentPosts(brand, mergedPosts);

      setDataSource(data.source === "gsheet" ? "gsheet" : "seed");
      if (data.warning) {
        setSheetWarning(data.warning);
      }
    } catch (err) {
      setSheetWarning(err instanceof Error ? err.message : "Could not refresh Google Sheet DB.");
    } finally {
      setIsLoadingSheet(false);
    }
  }, [brand]);

  // Hydrate brand-isolated storage + remote sheet on brand switch
  useEffect(() => {
    setRows(readStoredInsights(brand));
    setContentPosts(readStoredContentPosts(brand));
    setSaveBanner(null);
    setParseError(null);
    setExportMenuOpen(false);
    void fetchFromSheet();
  }, [brand, fetchFromSheet]);

  useEffect(() => {
    if (!exportMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [exportMenuOpen]);

  const availableMetrics = useMemo(() => listAvailableMetrics(rows), [rows]);

  useEffect(() => {
    if (availableMetrics.length > 0 && !availableMetrics.some((m) => m.toLowerCase() === selectedMetric.toLowerCase())) {
      setSelectedMetric(availableMetrics[0]);
    }
  }, [availableMetrics, selectedMetric]);

  const metricBounds = useMemo(() => {
    const target = selectedMetric.trim().toLowerCase();
    const matching = rows
      .filter((r) => r.metric.trim().toLowerCase() === target)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return {
      min: matching[0]?.date ?? "",
      max: matching[matching.length - 1]?.date ?? "",
    };
  }, [rows, selectedMetric]);

  const handleSelectRange = (nextRange: InsightRangePreset) => {
    setRange(nextRange);
    if (nextRange === "custom") {
      if (!customStartDate && metricBounds.min) setCustomStartDate(metricBounds.min);
      if (!customEndDate && metricBounds.max) setCustomEndDate(metricBounds.max);
    }
  };

  const filteredRows = useMemo(
    () =>
      filterInsightsByRange(rows, selectedMetric, range, {
        startDate: customStartDate,
        endDate: customEndDate,
      }),
    [rows, selectedMetric, range, customStartDate, customEndDate]
  );

  const aggregatedPoints = useMemo(
    () => aggregateInsightRows(filteredRows, granularity),
    [filteredRows, granularity]
  );

  const kpis = useMemo(
    () => computeAggregatedKpis(aggregatedPoints, filteredRows, granularity),
    [aggregatedPoints, filteredRows, granularity]
  );

  const tableRows = useMemo(() => {
    const withDelta = aggregatedPoints.map((point, idx) => ({
      point,
      delta:
        idx > 0
          ? Math.round((point.value - aggregatedPoints[idx - 1].value) * 100) / 100
          : null,
    }));
    return tableSortDesc ? [...withDelta].reverse() : withDelta;
  }, [aggregatedPoints, tableSortDesc]);

  const rangeBadgeText = useMemo(() => {
    if (filteredRows.length === 0) return "No matching dates";
    const first = formatShortDateLabel(filteredRows[0].date);
    const last = formatShortDateLabel(filteredRows[filteredRows.length - 1].date);
    const periodSummary =
      granularity === "monthly"
        ? `${aggregatedPoints.length} month${aggregatedPoints.length === 1 ? "" : "s"}`
        : granularity === "weekly"
          ? `${aggregatedPoints.length} week${aggregatedPoints.length === 1 ? "" : "s"}`
          : `${filteredRows.length} day${filteredRows.length === 1 ? "" : "s"}`;
    return `${first} – ${last} · ${periodSummary}`;
  }, [filteredRows, aggregatedPoints.length, granularity]);

  const ingestFiles = useCallback(async (files: FileList | File[], targetBrand: StudioBrand) => {
    const fileArray = Array.from(files).filter((f) => f.size > 0);
    if (fileArray.length === 0) return;

    setParseError(null);
    const nextStaged: StagedCsvUpload[] = [];
    const errors: string[] = [];

    for (const file of fileArray) {
      try {
        const buffer = await file.arrayBuffer();
        const text = decodeCsvBuffer(buffer);
        const parsed = parseMetaInsightsCsv(text, file.name);
        nextStaged.push({
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
          filename: file.name,
          targetBrand,
          parsed,
        });
      } catch (err) {
        errors.push(
          `${file.name}: ${err instanceof Error ? err.message : "Failed to parse CSV."}`
        );
      }
    }

    if (errors.length > 0) {
      setParseError(errors.join(" "));
    }
    if (nextStaged.length > 0) {
      setStagedUploads((prev) => [...prev, ...nextStaged]);
    }
  }, []);

  const handleDropOnBrand = (e: React.DragEvent<HTMLDivElement>, targetBrand: StudioBrand) => {
    e.preventDefault();
    e.stopPropagation();
    setDragHoverTarget(null);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void ingestFiles(e.dataTransfer.files, targetBrand);
    }
  };

  const handleUpdateStagedBrand = (id: string, nextBrand: StudioBrand) => {
    setStagedUploads((prev) =>
      prev.map((item) => (item.id === id ? { ...item, targetBrand: nextBrand } : item))
    );
  };

  const handleRemoveStaged = (id: string) => {
    setStagedUploads((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveStaged = async () => {
    if (stagedUploads.length === 0) return;
    setIsSaving(true);
    setParseError(null);

    try {
      let lastBanner: SaveResultBanner | null = null;

      for (const item of stagedUploads) {
        const currentStored = readStoredInsights(item.targetBrand);
        const { merged, inserted, updated } = mergeInsightRows(currentStored, item.parsed.rows);
        const incomingPosts = item.parsed.contentPosts ?? [];
        const currentStoredPosts = readStoredContentPosts(item.targetBrand);
        const mergedPostsResult = mergeContentPosts(currentStoredPosts, incomingPosts);

        const res = await fetch("/api/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brand: item.targetBrand,
            action: "upsert_many",
            rows: item.parsed.rows,
            contentPosts: incomingPosts.length > 0 ? incomingPosts : undefined,
            backupCsv: {
              filename: item.filename,
              contentUtf8: item.parsed.cleanCsvUtf8,
            },
          }),
        });

        const { data, fallbackError } = await parseApiJson<{
          ok?: boolean;
          persisted?: "gsheet" | "local_only";
          inserted?: number;
          updated?: number;
          driveBackedUp?: boolean;
          driveFileUrl?: string;
          driveWarning?: string;
          error?: string;
        }>(res, "saving page insights");

        if (!res.ok || !data?.ok) {
          throw new Error(data?.error || fallbackError || `Save failed (HTTP ${res.status})`);
        }

        const enrichedRows = data.driveFileUrl
          ? merged.map((r) =>
              item.parsed.rows.some((inc) => inc.id === r.id)
                ? { ...r, driveFileUrl: data.driveFileUrl }
                : r
            )
          : merged;

        writeStoredInsights(item.targetBrand, enrichedRows);

        const enrichedPosts =
          incomingPosts.length > 0 && data.driveFileUrl
            ? mergedPostsResult.merged.map((p) =>
                incomingPosts.some((inc) => inc.postId === p.postId)
                  ? { ...p, driveFileUrl: data.driveFileUrl }
                  : p
              )
            : mergedPostsResult.merged;

        if (incomingPosts.length > 0) {
          writeStoredContentPosts(item.targetBrand, enrichedPosts);
        }

        if (item.targetBrand === brand) {
          setRows(enrichedRows);
          if (incomingPosts.length > 0) {
            setContentPosts(enrichedPosts);
          }
          setSelectedMetric(item.parsed.metric);
          if (data.persisted === "gsheet") setDataSource("gsheet");
        }

        lastBanner = {
          targetBrand: item.targetBrand,
          metric: item.parsed.metric,
          inserted: data.persisted === "gsheet" ? Number(data.inserted ?? inserted) : inserted,
          updated: data.persisted === "gsheet" ? Number(data.updated ?? updated) : updated,
          persisted: data.persisted === "gsheet" ? "gsheet" : "local_only",
          driveBackedUp: Boolean(data.driveBackedUp),
          driveFileUrl: data.driveFileUrl || undefined,
          warning: data.driveWarning || undefined,
        };
      }

      setStagedUploads([]);
      if (lastBanner) setSaveBanner(lastBanner);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to save insights.");
    } finally {
      setIsSaving(false);
    }
  };

  const slugBrand = isPixelCortex ? "pixel-cortex" : "system-shapers";
  const slugMetric = selectedMetric.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const todayIso = new Date().toISOString().slice(0, 10);

  const exportContext = useMemo(
    () => ({
      brand,
      metric: selectedMetric,
      granularity,
      rangeLabel: rangeBadgeText,
      reportLabel: INSIGHTS_REPORT_LABELS[brand],
      points: aggregatedPoints,
      kpis,
      contentPosts,
    }),
    [brand, selectedMetric, granularity, rangeBadgeText, aggregatedPoints, kpis, contentPosts]
  );

  const handleCopyFullAiReport = async () => {
    const md = buildFullAiInsightsReport(exportContext);
    const ok = await copyTextWithFallback(md);
    if (ok) {
      setFullCopied(true);
      window.setTimeout(() => setFullCopied(false), 1800);
    }
  };

  const handleExportCleanCsv = () => {
    if (aggregatedPoints.length === 0) return;
    const csvText = serializeAggregatedInsightsCsv(aggregatedPoints, filteredRows, granularity);
    downloadTextFile(
      `${slugBrand}-${slugMetric}-${granularity}-${range}-${todayIso}.csv`,
      csvText,
      "text/csv;charset=utf-8;"
    );
    setExportMenuOpen(false);
  };

  const handleExportFullXlsx = () => {
    downloadXlsxFile(
      `${slugBrand}-insights-report-${todayIso}.xlsx`,
      buildFullWorkbookSheets(exportContext)
    );
    setExportMenuOpen(false);
  };

  const handleExportFullMarkdown = () => {
    downloadTextFile(
      `${slugBrand}-insights-ai-report-${todayIso}.md`,
      buildFullAiInsightsReport(exportContext),
      "text/markdown;charset=utf-8;"
    );
    setExportMenuOpen(false);
  };

  const handleExportFullJson = () => {
    downloadTextFile(
      `${slugBrand}-insights-data-${todayIso}.json`,
      buildFullInsightsJson(exportContext),
      "application/json;charset=utf-8;"
    );
    setExportMenuOpen(false);
  };

  const primaryBtnClass = isPixelCortex
    ? "bg-[#7C3AED] hover:bg-[#6D28D9] text-white"
    : "bg-[#D94826] hover:bg-[#BE3B1C] text-white";

  const activePillClass = isPixelCortex
    ? "bg-[#7C3AED] text-white"
    : "bg-[#D94826] text-white";

  return (
    <div className="flex flex-col gap-6">
      {/* Header Banner */}
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                  isPixelCortex
                    ? "border border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9] dark:border-[#3B2F63] dark:bg-[#262038] dark:text-[#C4B5FD]"
                    : "border border-[#F2CFC5] bg-[#FDF3F0] text-[#B8391B] dark:border-[#5C3126] dark:bg-[#2F1D18] dark:text-[#F49A83]"
                }`}
              >
                <BarChart3 className="h-3 w-3" aria-hidden="true" />
                {brandMeta.sheetTab}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                  dataSource === "gsheet"
                    ? "bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D]/40 dark:text-[#86EFAC]"
                    : "bg-[#F3F2EE] text-[#5F5E5A] dark:bg-[#262622] dark:text-[#A3A199]"
                }`}
              >
                <Database className="h-3 w-3" aria-hidden="true" />
                {dataSource === "gsheet" ? "Google Sheet DB (Live)" : "Seeded + Local Cache"}
              </span>
            </div>
            <h1 className="mt-2 text-xl font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF]">
              {brandMeta.name} — Page Insights
            </h1>
            <p className="mt-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
              {brandMeta.subtitle} · <strong>{INSIGHTS_REPORT_LABELS[brand]}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchFromSheet()}
              disabled={isLoadingSheet}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#171715] hover:border-[#171715] disabled:opacity-60 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingSheet ? "animate-spin" : ""}`} aria-hidden="true" />
              Refresh Sheet
            </button>
            <a
              href={INSIGHTS_DRIVE_FOLDER_URLS[brand]}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#171715] hover:border-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              Drive Folder
              <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => void handleCopyFullAiReport()}
              disabled={filteredRows.length === 0 && contentPosts.length === 0}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                fullCopied
                  ? "border-[#16A34A] bg-[#F0FDF4] text-[#166534] dark:border-[#22C55E] dark:bg-[#14532D]/40 dark:text-[#86EFAC]"
                  : "border-[#E5E3DC] bg-white text-[#171715] hover:border-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              }`}
            >
              {fullCopied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {fullCopied ? "Copied Full Report!" : "Copy Full AI Report"}
            </button>

            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                disabled={filteredRows.length === 0 && contentPosts.length === 0}
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${primaryBtnClass}`}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export
                <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-[#E5E3DC] bg-white p-1.5 shadow-lg dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportFullXlsx}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#171715] hover:bg-[#F3F2EE] dark:text-[#F5F4EF] dark:hover:bg-[#262622]"
                  >
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Full Workbook (.xlsx)</div>
                      <div className="text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                        All KPIs, charts &amp; posts sheets
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportCleanCsv}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#171715] hover:bg-[#F3F2EE] dark:text-[#F5F4EF] dark:hover:bg-[#262622]"
                  >
                    <Download className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Time Series (.csv)</div>
                      <div className="text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                        Filtered {selectedMetric} ({granularity})
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportFullMarkdown}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#171715] hover:bg-[#F3F2EE] dark:text-[#F5F4EF] dark:hover:bg-[#262622]"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-[#7C3AED]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">AI Report (.md)</div>
                      <div className="text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                        Clean Markdown for AI tools
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportFullJson}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#171715] hover:bg-[#F3F2EE] dark:text-[#F5F4EF] dark:hover:bg-[#262622]"
                  >
                    <FileCode2 className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Structured Data (.json)</div>
                      <div className="text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                        Typed JSON for scripts / AI
                      </div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {sheetWarning && (
          <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
            {sheetWarning}
          </p>
        )}
      </section>

      {/* Drag-and-Drop Target-Page CSV Uploader */}
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
              Drag &amp; Drop Meta Business Suite CSV
            </h2>
            <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
              Drop <code className="font-mono">Views.csv</code>, <code className="font-mono">Reach.csv</code>, or a Meta <strong>Content Publish-Time Summary CSV</strong> straight onto the page you want to update. Overlapping dates and posts merge cleanly without duplicates.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {(["system_shapers", "pixel_cortex"] as StudioBrand[]).map((target) => {
            const meta = BRAND_META[target];
            const isTargetPc = target === "pixel_cortex";
            const isActiveWorkspace = target === brand;
            const isHovering = dragHoverTarget === target;
            const inputRef = isTargetPc ? pcFileInputRef : ssFileInputRef;

            return (
              <div
                key={target}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragHoverTarget(target);
                }}
                onDragLeave={() => setDragHoverTarget((curr) => (curr === target ? null : curr))}
                onDrop={(e) => handleDropOnBrand(e, target)}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                aria-label={`Drop or choose CSV for ${meta.name}`}
                className={`group flex cursor-pointer flex-col justify-between gap-3 rounded-xl border-2 border-dashed p-4 transition-colors ${
                  isHovering
                    ? isTargetPc
                      ? "border-[#7C3AED] bg-[#F5F3FF] dark:border-[#A78BFA] dark:bg-[#262038]"
                      : "border-[#D94826] bg-[#FDF3F0] dark:border-[#E85D3B] dark:bg-[#2F1D18]"
                    : isActiveWorkspace
                      ? isTargetPc
                        ? "border-[#C4B5FD] bg-[#FAF8FF] hover:border-[#7C3AED] dark:border-[#4C3B7A] dark:bg-[#1D1928]"
                        : "border-[#F0B8A8] bg-[#FFFBF9] hover:border-[#D94826] dark:border-[#5C3126] dark:bg-[#201714]"
                      : "border-[#DCD9D0] bg-[#FAF9F6] hover:border-[#171715] dark:border-[#32322D] dark:bg-[#141412]"
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      void ingestFiles(e.target.files, target);
                    }
                    e.target.value = "";
                  }}
                />
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isTargetPc
                          ? "bg-[#EDE9FE] text-[#6D28D9] dark:bg-[#2E2448] dark:text-[#C4B5FD]"
                          : "bg-[#FDE8E1] text-[#D94826] dark:bg-[#3A2018] dark:text-[#F49A83]"
                      }`}
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
                          {meta.name}
                        </span>
                        {isActiveWorkspace && (
                          <span className="rounded bg-[#171715]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#171715] dark:bg-white/10 dark:text-[#F5F4EF]">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                        Sheet: {meta.sheetTab} · Drive: {meta.driveFolderLabel}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                  {isHovering
                    ? `Release to stage CSV for ${meta.name}`
                    : `Drop CSV here or click to browse for ${meta.name}`}
                </p>
              </div>
            );
          })}
        </div>

        {/* Parse Error Alert */}
        {parseError && (
          <div className="mt-3 flex items-start justify-between gap-2 rounded-lg border border-[#F2C6BE] bg-[#FEF4F2] px-3.5 py-2.5 text-xs text-[#991B1B] dark:border-[#5C2B22] dark:bg-[#2A1612] dark:text-[#FCA5A5]">
            <span>{parseError}</span>
            <button
              type="button"
              onClick={() => setParseError(null)}
              aria-label="Dismiss error"
              className="rounded p-0.5 hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Staged Preview Before Saving */}
        {stagedUploads.length > 0 && (
          <div className="mt-4 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] p-4 dark:border-[#2E2E2A] dark:bg-[#141412]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[#171715] dark:text-[#F5F4EF]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#171715] dark:text-[#F5F4EF]">
                  Ready to Save ({stagedUploads.length} file{stagedUploads.length === 1 ? "" : "s"})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStagedUploads([])}
                  disabled={isSaving}
                  className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveStaged()}
                  disabled={isSaving}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60 ${primaryBtnClass}`}
                >
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSaving ? "Saving to Sheet & Drive..." : "Save to Google Sheet & Backup CSV"}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {stagedUploads.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E3DC] bg-white px-3.5 py-2.5 text-xs dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {item.filename}
                    </span>
                    <span className="rounded bg-[#F3F2EE] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#171715] dark:bg-[#262622] dark:text-[#F5F4EF]">
                      {item.parsed.format === "content_summary"
                        ? `Content Summary · ${item.parsed.contentPosts?.length ?? 0} posts`
                        : item.parsed.metric}
                    </span>
                    <span className="text-[#5F5E5A] dark:text-[#A3A199]">
                      {item.parsed.rows.length} days ({item.parsed.dateStart} → {item.parsed.dateEnd}) · Total{" "}
                      <strong className="font-mono text-[#171715] dark:text-[#F5F4EF]">
                        {item.parsed.totalValue.toLocaleString()}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                      <span>Save to:</span>
                      <select
                        value={item.targetBrand}
                        onChange={(e) =>
                          handleUpdateStagedBrand(item.id, e.target.value as StudioBrand)
                        }
                        className="rounded-md border border-[#E5E3DC] bg-white px-2 py-1 font-semibold text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                      >
                        <option value="system_shapers">System Shapers (SS_Insights)</option>
                        <option value="pixel_cortex">Pixel Cortex (PC_Insights)</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleRemoveStaged(item.id)}
                      aria-label={`Remove ${item.filename}`}
                      className="rounded p-1 text-[#5F5E5A] hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#262622]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Save Result Confirmation Banner */}
        {saveBanner && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2.5 text-xs text-[#166534] dark:border-[#166534]/50 dark:bg-[#14532D]/25 dark:text-[#86EFAC]">
            <div className="flex flex-wrap items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Saved <strong>{saveBanner.metric}</strong> to{" "}
                <strong>{BRAND_META[saveBanner.targetBrand].name}</strong> (
                {BRAND_META[saveBanner.targetBrand].sheetTab}): {saveBanner.inserted} added,{" "}
                {saveBanner.updated} updated
                {saveBanner.persisted === "gsheet"
                  ? " in Google Sheet DB"
                  : " in local browser cache (set TINIG_GSHEET_WEBAPP_URL for live Sheet sync)"}
                .
              </span>
              {saveBanner.driveBackedUp && saveBanner.driveFileUrl && (
                <a
                  href={saveBanner.driveFileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 underline font-semibold"
                >
                  View CSV Backup
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
              {saveBanner.warning && !saveBanner.driveBackedUp && (
                <span className="opacity-85">({saveBanner.warning})</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {saveBanner.targetBrand !== brand && onSwitchBrand && (
                <button
                  type="button"
                  onClick={() => onSwitchBrand(saveBanner.targetBrand)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#166534] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#14532D]"
                >
                  Open {BRAND_META[saveBanner.targetBrand].name} Insights
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSaveBanner(null)}
                aria-label="Dismiss notice"
                className="rounded p-0.5 hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
            Total {selectedMetric}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
            {kpis.total.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
            {kpis.activeDays} active of {kpis.dayCount} days
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
            {granularity === "monthly"
              ? "Monthly Average"
              : granularity === "weekly"
                ? "Weekly Average"
                : "Daily Average"}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
            {kpis.periodAvg.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
            across {kpis.periodCount}{" "}
            {granularity === "monthly"
              ? kpis.periodCount === 1
                ? "month"
                : "months"
              : granularity === "weekly"
                ? kpis.periodCount === 1
                  ? "week"
                  : "weeks"
                : kpis.periodCount === 1
                  ? "day"
                  : "days"}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
            {granularity === "monthly"
              ? "Peak Month"
              : granularity === "weekly"
                ? "Peak Week"
                : "Peak Day"}
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
            {kpis.peakPeriod ? kpis.peakPeriod.value.toLocaleString() : "—"}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
            {kpis.peakPeriod ? kpis.peakPeriod.label : "No data"}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E3DC] bg-white p-4 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
            {granularity === "monthly"
              ? "Month-over-Month"
              : granularity === "weekly"
                ? "Week-over-Week"
                : "7-Day Trend"}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            {kpis.trendPct !== null ? (
              <>
                {kpis.trendPct >= 0 ? (
                  <ArrowUpRight className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
                )}
                <span
                  className={`font-mono text-2xl font-bold tabular-nums ${
                    kpis.trendPct >= 0
                      ? "text-[#166534] dark:text-[#86EFAC]"
                      : "text-[#991B1B] dark:text-[#FCA5A5]"
                  }`}
                >
                  {kpis.trendPct > 0 ? "+" : ""}
                  {kpis.trendPct}%
                </span>
              </>
            ) : (
              <span className="font-mono text-2xl font-bold text-[#5F5E5A] dark:text-[#A3A199]">
                —
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
            {kpis.trendLabel}
          </p>
        </div>
      </section>

      {/* Main Chart Card */}
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        {/* Row 1: Metric pills + Granularity (Daily / Weekly / Monthly) + Chart Mode */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <TrendingUp className="mr-1 h-4 w-4 text-[#5F5E5A] dark:text-[#A3A199]" aria-hidden="true" />
            {(availableMetrics.length > 0 ? availableMetrics : ["Views"]).map((m) => {
              const isSelected = m.toLowerCase() === selectedMetric.toLowerCase();
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMetric(m)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                    isSelected
                      ? activePillClass
                      : "bg-[#F3F2EE] text-[#5F5E5A] hover:text-[#171715] dark:bg-[#262622] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Granularity Switcher */}
            <div
              role="group"
              aria-label="Chart time grouping"
              className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-xs dark:border-[#2E2E2A] dark:bg-[#111110]"
            >
              {GRANULARITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGranularity(opt.id)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    granularity === opt.id
                      ? activePillClass
                      : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Chart Overlay Toggles */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-[11px] dark:border-[#2E2E2A] dark:bg-[#111110]">
              <button
                type="button"
                onClick={() => setShowMovingAvg((prev) => !prev)}
                className={`rounded-md px-2 py-1 font-semibold transition-colors ${
                  showMovingAvg
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#222220] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199]"
                }`}
              >
                {granularity === "daily" ? "7d Avg" : "3p Avg"}
              </button>
              <button
                type="button"
                onClick={() => setShowAverageLine((prev) => !prev)}
                className={`rounded-md px-2 py-1 font-semibold transition-colors ${
                  showAverageLine
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#222220] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199]"
                }`}
              >
                Mean
              </button>
            </div>

            {/* Area / Bar Switcher */}
            <div
              role="group"
              aria-label="Chart visual style"
              className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-xs dark:border-[#2E2E2A] dark:bg-[#111110]"
            >
              <button
                type="button"
                onClick={() => setChartMode("area")}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  chartMode === "area"
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#222220] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199]"
                }`}
              >
                Area
              </button>
              <button
                type="button"
                onClick={() => setChartMode("bar")}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  chartMode === "bar"
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#222220] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199]"
                }`}
              >
                Bar
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Date Range Filter Strip + Custom Date Pickers */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#2B2B27] dark:bg-[#141412]">
          <div className="flex flex-wrap items-center gap-1.5">
            <Calendar className="mr-0.5 h-3.5 w-3.5 text-[#5F5E5A] dark:text-[#A3A199]" aria-hidden="true" />
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectRange(opt.id)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  range === opt.id
                    ? "bg-[#171715] text-white dark:bg-[#F5F4EF] dark:text-[#171715]"
                    : "text-[#5F5E5A] hover:bg-white hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#222220] dark:hover:text-[#F5F4EF]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
            {rangeBadgeText}
          </span>
          <ChartActionBar
            compact
            label={`${selectedMetric} (${granularity}) Chart`}
            fileSlug={`${slugBrand}-${slugMetric}-${granularity}-${range}-${todayIso}`}
            getAiText={() => formatTimeSeriesForAi(exportContext)}
            getCsv={() => serializeAggregatedInsightsCsv(aggregatedPoints, filteredRows, granularity)}
            getXlsxSheets={() => [timeSeriesToSheet(exportContext)]}
          />
        </div>

        {range === "custom" && (
          <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#E5E3DC] bg-white px-3.5 py-2.5 text-xs dark:border-[#2E2E2A] dark:bg-[#141412]">
            <label className="flex items-center gap-2 font-medium text-[#5F5E5A] dark:text-[#A3A199]">
              <span>From</span>
              <input
                type="date"
                value={customStartDate}
                min={metricBounds.min || undefined}
                max={customEndDate || metricBounds.max || undefined}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="rounded-md border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
            </label>
            <label className="flex items-center gap-2 font-medium text-[#5F5E5A] dark:text-[#A3A199]">
              <span>To</span>
              <input
                type="date"
                value={customEndDate}
                min={customStartDate || metricBounds.min || undefined}
                max={metricBounds.max || undefined}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="rounded-md border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setCustomStartDate(metricBounds.min);
                setCustomEndDate(metricBounds.max);
              }}
              className="rounded-md border border-[#E5E3DC] px-2.5 py-1 text-[11px] font-semibold text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
            >
              Reset Dates
            </button>
          </div>
        )}

        <InsightsChart
          brand={brand}
          metric={selectedMetric}
          points={aggregatedPoints}
          granularity={granularity}
          mode={chartMode}
          showMovingAvg={showMovingAvg}
          showAverageLine={showAverageLine}
        />
      </section>

      {/* Advanced Content KPIs, Funnel, Best Hour, Leaderboard, Distribution & Full Post Table */}
      <AdvancedInsightsCharts brand={brand} posts={contentPosts} />

      {/* Period Breakdown Table */}
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
            {granularity === "monthly"
              ? `Monthly Summary (${tableRows.length} months)`
              : granularity === "weekly"
                ? `Weekly Breakdown (${tableRows.length} weeks)`
                : `Daily Log (${tableRows.length} days)`}
          </h2>
          <button
            type="button"
            onClick={() => setTableSortDesc((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs font-medium text-[#5F5E5A] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199]"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            {tableSortDesc ? "Newest first" : "Oldest first"}
          </button>
        </div>

        <div className="max-h-[360px] overflow-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-white dark:bg-[#1A1A18]">
              <tr className="border-b border-[#E5E3DC] font-mono text-[11px] uppercase tracking-wider text-[#5F5E5A] dark:border-[#2E2E2A] dark:text-[#A3A199]">
                <th className="py-2 pr-3">
                  {granularity === "daily" ? "Date" : "Period"}
                </th>
                {granularity !== "daily" && <th className="py-2 pr-3">Date Span</th>}
                <th className="py-2 pr-3">Metric</th>
                <th className="py-2 pr-3 text-right">Value</th>
                <th className="py-2 pr-3 text-right">Change</th>
                <th className="py-2 pr-3">
                  {granularity === "daily" ? "Source CSV" : "Days"}
                </th>
                <th className="py-2 text-right">Backup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#2A2A26]">
              {tableRows.map(({ point, delta }) => (
                <tr key={point.id} className="hover:bg-[#FAF9F6] dark:hover:bg-[#222220]/50">
                  <td className="py-2 pr-3 font-mono font-medium text-[#171715] dark:text-[#F5F4EF]">
                    {granularity === "daily" ? point.dateStart : point.label}
                  </td>
                  {granularity !== "daily" && (
                    <td className="py-2 pr-3 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                      {point.dateStart} → {point.dateEnd}
                    </td>
                  )}
                  <td className="py-2 pr-3 text-[#5F5E5A] dark:text-[#A3A199]">{point.metric}</td>
                  <td className="py-2 pr-3 text-right font-mono font-semibold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
                    {point.value.toLocaleString()}
                  </td>
                  <td className="py-2 pr-3 text-right font-mono tabular-nums">
                    {delta === null ? (
                      <span className="text-[#5F5E5A] dark:text-[#A3A199]">—</span>
                    ) : delta > 0 ? (
                      <span className="text-[#166534] dark:text-[#86EFAC]">
                        +{delta.toLocaleString()}
                      </span>
                    ) : delta < 0 ? (
                      <span className="text-[#991B1B] dark:text-[#FCA5A5]">
                        {delta.toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-[#5F5E5A] dark:text-[#A3A199]">0</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                    {granularity === "daily" ? point.sourceFile || "—" : `${point.dayCount}d`}
                  </td>
                  <td className="py-2 text-right">
                    {point.driveFileUrl ? (
                      <a
                        href={point.driveFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold underline text-[#171715] dark:text-[#F5F4EF]"
                      >
                        Drive
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                        Seeded
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
