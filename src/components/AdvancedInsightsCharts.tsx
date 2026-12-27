"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Clock,
  ExternalLink,
  Flame,
  Heart,
  Layers,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { ChartActionBar } from "@/components/ChartActionBar";
import {
  contentPostsToSheet,
  formatContentPostsForAi,
  formatDistributionAndFormatsForAi,
  formatFunnelAndEngagementForAi,
  formatLeaderboardForAi,
  formatLifetimeKpisForAi,
  formatPublishHoursForAi,
  funnelToCsv,
  funnelToSheet,
  leaderboardToCsv,
  leaderboardToSheet,
  lifetimeKpisToCsv,
  lifetimeKpisToSheet,
  publishHoursToCsv,
  publishHoursToSheet,
  tiersAndFormatsToCsv,
  tiersAndFormatsToSheets,
} from "@/lib/insightsAiExport";
import {
  type PublishHourTimezone,
  computeContentSummaryKpis,
  computeDistributionBuckets,
  computePostTypeBreakdown,
  computePublishHourStats,
  formatCompactNumber,
  parseDistributionMultiplier,
  serializeContentPostsCsv,
} from "@/lib/metaInsightsCsv";
import type { ContentPostInsight, ContentPostType, StudioBrand } from "@/types";

interface AdvancedInsightsChartsProps {
  brand: StudioBrand;
  posts: ContentPostInsight[];
}

type LeaderboardMetric = "views" | "netFollows" | "interactions" | "avgSecondsViewed";
type HourChartMetric = "medianViews" | "avgViews" | "totalViews";
type PostSortKey =
  | "publishTime"
  | "views"
  | "impressions"
  | "viewers"
  | "avgSecondsViewed"
  | "interactions"
  | "reactions"
  | "netFollows"
  | "distribution";

function formatMetricVal(value: number | null, isFloat = false): string {
  if (value === null || !Number.isFinite(value)) return "—";
  if (isFloat) return `${value.toFixed(1)}s`;
  return Math.round(value).toLocaleString();
}

function getDistributionBadgeClass(raw: string): string {
  const mult = parseDistributionMultiplier(raw);
  if (mult === null) {
    return "bg-[#F3F2EE] text-[#5F5E5A] dark:bg-[#262622] dark:text-[#A3A199]";
  }
  if (mult >= 3) {
    return "bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D]/40 dark:text-[#86EFAC]";
  }
  if (mult >= 0) {
    return "bg-[#DBEAFE] text-[#1E40AF] dark:bg-[#1E3A8A]/40 dark:text-[#93C5FD]";
  }
  return "bg-[#FEF3C7] text-[#92400E] dark:bg-[#78350F]/40 dark:text-[#FCD34D]";
}

export function AdvancedInsightsCharts({ brand, posts }: AdvancedInsightsChartsProps) {
  const isPixelCortex = brand === "pixel_cortex";
  const accentHex = isPixelCortex ? "#7C3AED" : "#D94826";
  const accentSoftBg = isPixelCortex
    ? "border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9] dark:border-[#3B2F63] dark:bg-[#262038] dark:text-[#C4B5FD]"
    : "border-[#F2CFC5] bg-[#FDF3F0] text-[#B8391B] dark:border-[#5C3126] dark:bg-[#2F1D18] dark:text-[#F49A83]";
  const activePillClass = isPixelCortex
    ? "bg-[#7C3AED] text-white"
    : "bg-[#D94826] text-white";

  const [hourMetric, setHourMetric] = useState<HourChartMetric>("medianViews");
  const [hourTimezone, setHourTimezone] = useState<PublishHourTimezone>("pht");
  const [leaderMetric, setLeaderMetric] = useState<LeaderboardMetric>("views");
  const [typeFilter, setTypeFilter] = useState<"All" | ContentPostType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState<PostSortKey>("views");
  const [sortDesc, setSortDesc] = useState(true);

  const kpis = useMemo(() => computeContentSummaryKpis(posts), [posts]);
  const hourStats = useMemo(
    () => computePublishHourStats(posts, hourTimezone),
    [posts, hourTimezone]
  );
  const distBuckets = useMemo(() => computeDistributionBuckets(posts), [posts]);
  const typeBreakdown = useMemo(() => computePostTypeBreakdown(posts), [posts]);

  const bestHour = useMemo(() => {
    if (hourStats.length === 0) return null;
    // Prefer slots with >= 2 posts for Median/Avg so a single viral outlier (n=1) doesn't mislead
    const multiPost = hourStats.filter((h) => h.postCount >= 2);
    const pool =
      hourMetric !== "totalViews" && multiPost.length > 0 ? multiPost : hourStats;
    return pool.reduce((best, curr) =>
      curr[hourMetric] > best[hourMetric] ? curr : best
    );
  }, [hourStats, hourMetric]);

  const maxHourVal = useMemo(
    () => Math.max(...hourStats.map((h) => h[hourMetric]), 1),
    [hourStats, hourMetric]
  );

  const leaderboardPosts = useMemo(() => {
    const eligible =
      leaderMetric === "avgSecondsViewed"
        ? posts.filter((p) => p.avgSecondsViewed !== null)
        : posts;
    return [...eligible]
      .sort((a, b) => {
        const av = Number(a[leaderMetric] ?? 0);
        const bv = Number(b[leaderMetric] ?? 0);
        return bv - av;
      })
      .slice(0, 10);
  }, [posts, leaderMetric]);

  const maxLeaderVal = useMemo(
    () =>
      Math.max(
        ...leaderboardPosts.map((p) => Number(p[leaderMetric] ?? 0)),
        1
      ),
    [leaderboardPosts, leaderMetric]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (typeFilter !== "All" && p.postType !== typeFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.publishDate.includes(q)) return false;
      return true;
    });
    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "publishTime") {
        cmp = a.publishTime.localeCompare(b.publishTime);
      } else if (sortKey === "distribution") {
        const am = parseDistributionMultiplier(a.distribution) ?? -999;
        const bm = parseDistributionMultiplier(b.distribution) ?? -999;
        cmp = am - bm;
      } else {
        cmp = Number(a[sortKey] ?? -1) - Number(b[sortKey] ?? -1);
      }
      return sortDesc ? -cmp : cmp;
    });
    return list;
  }, [posts, typeFilter, searchQuery, sortKey, sortDesc]);

  const handleSort = (key: PostSortKey) => {
    if (sortKey === key) {
      setSortDesc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const slugBrand = isPixelCortex ? "pixel-cortex" : "system-shapers";
  const todayIso = new Date().toISOString().slice(0, 10);

  if (posts.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-[#D9D6CE] bg-[#FAF9F6] p-6 dark:border-[#34342F] dark:bg-[#141412]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${accentSoftBg}`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Ready for Content Summary CSV
            </span>
            <h2 className="mt-2 text-base font-bold text-[#171715] dark:text-[#F5F4EF]">
              Advanced Content KPIs &amp; Charts — {isPixelCortex ? "Pixel Cortex" : "System Shapers"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5F5E5A] dark:text-[#A3A199]">
              Drop a Meta Business Suite <strong>Content · Publish time · Lifetime Summary</strong> CSV into{" "}
              <strong>{isPixelCortex ? "Pixel Cortex" : "System Shapers"}</strong> above to automatically unlock:
              Impressions &amp; Viewers funnel, Engagement Rate, Follower Conversion per 1K viewers, Watch Hours &amp; Avg Watch Time, Best Publish Hour chart, Top 10 Posts Leaderboard, Distribution Buckets, and full Post Performance table.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-[#5F5E5A] dark:text-[#A3A199]">
            <div className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-2 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              Impressions &amp; Viewers
            </div>
            <div className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-2 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              Watch Time &amp; Hours
            </div>
            <div className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-2 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              Best Hour to Post
            </div>
            <div className="rounded-lg border border-[#E5E3DC] bg-white px-3 py-2 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
              Top 10 Leaderboard
            </div>
          </div>
        </div>
      </section>
    );
  }

  const maxFunnelVal = Math.max(kpis.totalViews, kpis.totalImpressions, kpis.totalViewers, 1);
  const engagementItems = [
    { label: "Reactions", count: kpis.totalReactions, color: "#E11D48" },
    { label: "Comments", count: kpis.totalComments, color: "#2563EB" },
    { label: "Saves", count: kpis.totalSaves, color: "#D97706" },
    { label: "Shares", count: kpis.totalShares, color: "#0D9488" },
    { label: "Net Follows", count: kpis.totalNetFollows, color: "#16A34A" },
  ];
  const engagementSum = Math.max(
    engagementItems.reduce((s, item) => s + item.count, 0),
    1
  );
  const totalBucketCount = Math.max(
    distBuckets.reduce((s, b) => s + b.count, 0),
    1
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Core Content KPIs Extracted From Lifetime Report */}
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
              Key Lifetime Performance KPIs ({kpis.postCount} posts · {kpis.reelCount} Reels, {kpis.photoCount} Photos)
            </h2>
            <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
              Extracted directly from Meta Business Suite Content Publish-Time Summary
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {kpis.viralPostCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#166534] dark:bg-[#14532D]/40 dark:text-[#86EFAC]">
                <Flame className="h-3 w-3" aria-hidden="true" />
                {kpis.viralPostCount} Breakout Posts (≥ +3×)
              </span>
            )}
            <ChartActionBar
              compact
              label="Lifetime Performance KPIs"
              fileSlug={`${slugBrand}-lifetime-kpis-${todayIso}`}
              getAiText={() => formatLifetimeKpisForAi(brand, kpis)}
              getCsv={() => lifetimeKpisToCsv(kpis)}
              getXlsxSheets={() => [lifetimeKpisToSheet(kpis)]}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#2B2B27] dark:bg-[#141412]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Viewers &amp; Impressions
            </p>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
              {kpis.totalViewers.toLocaleString()}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
              {kpis.totalImpressions.toLocaleString()} imp · {kpis.viewsPerViewer}× views/viewer
            </p>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#2B2B27] dark:bg-[#141412]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              Engagement Rate
            </p>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
              {kpis.engagementRatePct.toFixed(2)}%
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
              {kpis.totalInteractions.toLocaleString()} interactions · {kpis.totalReactions} reactions
            </p>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#2B2B27] dark:bg-[#141412]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              Follower Conversion
            </p>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
              +{kpis.totalNetFollows.toLocaleString()}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
              {kpis.followsPer1kViewers.toFixed(2)} follows / 1K viewers
            </p>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#2B2B27] dark:bg-[#141412]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Watch Time (Reels)
            </p>
            <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
              {kpis.avgSecondsPerReelView.toFixed(1)}s
              <span className="ml-1 text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]">
                / view
              </span>
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
              {kpis.totalWatchHours} hrs · {kpis.avgSecondsPerReelViewer.toFixed(1)}s/viewer
              {kpis.avgReelCompletionPct !== null ? ` · ${kpis.avgReelCompletionPct}%` : ""}
            </p>
          </div>
        </div>
      </section>

      {/* Row 1 of Advanced Charts: Reach Funnel & Best Publish Hour */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Funnel + Engagement Mix */}
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
                <TrendingUp className="h-4 w-4 text-[#5F5E5A] dark:text-[#A3A199]" aria-hidden="true" />
                Reach Funnel &amp; Engagement Mix
              </h3>
              <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                Avg {kpis.avgViewsPerPost.toLocaleString()} views / post across all {kpis.postCount} posts
              </p>
            </div>
            <ChartActionBar
              compact
              label="Reach Funnel & Engagement Mix"
              fileSlug={`${slugBrand}-funnel-engagement-${todayIso}`}
              getAiText={() => formatFunnelAndEngagementForAi(brand, kpis)}
              getCsv={() => funnelToCsv(kpis)}
              getXlsxSheets={() => [funnelToSheet(kpis)]}
            />
          </div>

          <div className="space-y-3">
            {[
              { label: "Total Views", val: kpis.totalViews, note: "100% base" },
              {
                label: "Impressions",
                val: kpis.totalImpressions,
                note: `${((kpis.totalImpressions / Math.max(kpis.totalViews, 1)) * 100).toFixed(0)}% of views`,
              },
              {
                label: "Unique Viewers",
                val: kpis.totalViewers,
                note: `${kpis.viewsPerViewer}× avg replays`,
              },
            ].map((row, idx) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171715] dark:text-[#F5F4EF]">{row.label}</span>
                  <span className="font-mono text-[#5F5E5A] dark:text-[#A3A199]">
                    <strong className="text-[#171715] dark:text-[#F5F4EF]">
                      {row.val.toLocaleString()}
                    </strong>{" "}
                    · {row.note}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#F3F2EE] dark:bg-[#262622]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(4, (row.val / maxFunnelVal) * 100)}%`,
                      backgroundColor: accentHex,
                      opacity: idx === 0 ? 1 : idx === 1 ? 0.78 : 0.58,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Stacked Engagement Bar */}
          <div className="mt-5 border-t border-[#ECEAE4] pt-4 dark:border-[#2B2B27]">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
              Action Breakdown (Reactions, Comments, Saves, Shares, Follows)
            </p>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#F3F2EE] dark:bg-[#262622]">
              {engagementItems.map((item) => (
                <div
                  key={item.label}
                  title={`${item.label}: ${item.count.toLocaleString()}`}
                  style={{
                    width: `${(item.count / engagementSum) * 100}%`,
                    backgroundColor: item.color,
                  }}
                />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {engagementItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] dark:border-[#2B2B27] dark:bg-[#141412]"
                >
                  <span className="flex items-center gap-1.5 text-[#5F5E5A] dark:text-[#A3A199]">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    {item.label}
                  </span>
                  <span className="font-mono font-semibold text-[#171715] dark:text-[#F5F4EF]">
                    {item.count.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Best Publish Hour Chart */}
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
                <Clock className="h-4 w-4 text-[#5F5E5A] dark:text-[#A3A199]" aria-hidden="true" />
                Best Time to Post ({hourTimezone === "pht" ? "Philippine Time · PHT" : "Meta Export · PT"})
              </h3>
              <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                {bestHour
                  ? `Top slot${hourMetric !== "totalViews" && bestHour.postCount >= 2 ? " (≥2 posts)" : ""}: ${bestHour.label}${
                      hourTimezone === "pht" ? ` (${bestHour.metaPtLabel})` : ""
                    } · ${bestHour[hourMetric].toLocaleString()} ${
                      hourMetric === "medianViews"
                        ? "median"
                        : hourMetric === "avgViews"
                          ? "avg"
                          : "total"
                    } views (${bestHour.postCount}p)`
                  : "Publish hour distribution from Meta CSV"}
              </p>
            </div>
            <ChartActionBar
              compact
              label={`Best Time to Post (${hourTimezone === "pht" ? "PHT" : "Meta PT"})`}
              fileSlug={`${slugBrand}-publish-hours-${hourTimezone}-${todayIso}`}
              getAiText={() => formatPublishHoursForAi(brand, hourStats, hourMetric, hourTimezone)}
              getCsv={() => publishHoursToCsv(hourStats)}
              getXlsxSheets={() => [publishHoursToSheet(hourStats)]}
            />
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-[11px] dark:border-[#2E2E2A] dark:bg-[#111110]">
              <button
                type="button"
                onClick={() => setHourTimezone("pht")}
                className={`rounded-md px-2 py-1 font-semibold ${
                  hourTimezone === "pht" ? activePillClass : "text-[#5F5E5A] dark:text-[#A3A199]"
                }`}
              >
                PH Time (PHT)
              </button>
              <button
                type="button"
                onClick={() => setHourTimezone("meta_pt")}
                className={`rounded-md px-2 py-1 font-semibold ${
                  hourTimezone === "meta_pt" ? activePillClass : "text-[#5F5E5A] dark:text-[#A3A199]"
                }`}
              >
                Meta (PT)
              </button>
            </div>
            <div className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-[11px] dark:border-[#2E2E2A] dark:bg-[#111110]">
              {(
                [
                  ["medianViews", "Median"],
                  ["avgViews", "Avg"],
                  ["totalViews", "Total"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHourMetric(id)}
                  className={`rounded-md px-2 py-1 font-semibold ${
                    hourMetric === id ? activePillClass : "text-[#5F5E5A] dark:text-[#A3A199]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {hourStats.map((slot) => {
              const isBest = bestHour?.hour === slot.hour;
              const pct = Math.max(4, (slot[hourMetric] / maxHourVal) * 100);
              return (
                <div key={slot.hour} className="flex items-center gap-2.5 text-xs">
                  <div className="w-[82px] shrink-0 leading-tight">
                    <div className="font-mono font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {slot.label}
                    </div>
                    {hourTimezone === "pht" && (
                      <div className="font-mono text-[9px] text-[#8E8C84] dark:text-[#73726B]">
                        {slot.metaPtLabel}
                      </div>
                    )}
                  </div>
                  <div className="relative h-5 flex-1 overflow-hidden rounded-md bg-[#F3F2EE] dark:bg-[#262622]">
                    <div
                      className="h-full rounded-md transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: accentHex,
                        opacity: isBest ? 1 : slot.postCount === 1 ? 0.38 : 0.62,
                      }}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {slot.postCount === 1 && (
                        <span className="rounded bg-black/10 px-1 text-[9px] font-normal dark:bg-white/15">
                          n=1
                        </span>
                      )}
                      {formatCompactNumber(slot[hourMetric])}
                    </span>
                  </div>
                  <span className="w-16 shrink-0 text-right font-mono text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                    {slot.postCount}p · +{slot.netFollows}f
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
            {hourTimezone === "pht"
              ? "Auto-converted from Meta Pacific Time (PST UTC-8 = +16h, PDT UTC-7 = +15h) to Manila (PHT UTC+8). Median avoids viral outlier skew."
              : "Raw Meta Business Suite Pacific Time (PST/PDT) hours. Toggle PH Time (PHT) to see Manila upload times."}{" "}
            (<code>p</code> = posts, <code>f</code> = net follows, <code>n=1</code> = single-post sample.)
          </p>
        </section>
      </div>

      {/* Row 2 of Advanced Charts: Top 10 Leaderboard & Distribution/Format */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top 10 Posts Leaderboard */}
        <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 lg:col-span-2 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
              <Trophy className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              Top 10 Posts Leaderboard
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-[11px] dark:border-[#2E2E2A] dark:bg-[#111110]">
                {(
                  [
                    ["views", "Views"],
                    ["netFollows", "Follows"],
                    ["interactions", "Interactions"],
                    ["avgSecondsViewed", "Avg Watch"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLeaderMetric(id)}
                    className={`rounded-md px-2 py-1 font-semibold ${
                      leaderMetric === id ? activePillClass : "text-[#5F5E5A] dark:text-[#A3A199]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <ChartActionBar
                compact
                label="Top 10 Posts Leaderboard"
                fileSlug={`${slugBrand}-top10-${leaderMetric}-${todayIso}`}
                getAiText={() => formatLeaderboardForAi(brand, leaderboardPosts, leaderMetric)}
                getCsv={() => leaderboardToCsv(leaderboardPosts)}
                getXlsxSheets={() => [leaderboardToSheet(leaderboardPosts)]}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {leaderboardPosts.map((post, idx) => {
              const metricValue = Number(post[leaderMetric] ?? 0);
              const pct = Math.max(4, (metricValue / maxLeaderVal) * 100);
              return (
                <div key={post.postId} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F3F2EE] font-mono text-[10px] font-bold text-[#171715] dark:bg-[#262622] dark:text-[#F5F4EF]">
                        {idx + 1}
                      </span>
                      <a
                        href={post.permalink || undefined}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate font-medium text-[#171715] hover:underline dark:text-[#F5F4EF]"
                        title={post.title}
                      >
                        {post.title}
                      </a>
                    </div>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
                      {leaderMetric === "avgSecondsViewed"
                        ? `${metricValue.toFixed(1)}s`
                        : Math.round(metricValue).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pl-7">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F3F2EE] dark:bg-[#262622]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: accentHex,
                          opacity: idx === 0 ? 1 : idx < 3 ? 0.85 : 0.6,
                        }}
                      />
                    </div>
                    <span className="w-20 shrink-0 text-right font-mono text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                      {post.publishDate.slice(5)} · {post.distribution}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Distribution Buckets + Post Type Split */}
        <section className="flex flex-col gap-5 rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
                  <Layers className="h-4 w-4 text-[#5F5E5A] dark:text-[#A3A199]" aria-hidden="true" />
                  Distribution Multiplier Tiers
                </h3>
                <p className="mt-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                  Meta performance score vs page baseline
                </p>
              </div>
              <ChartActionBar
                compact
                label="Distribution Tiers & Formats"
                fileSlug={`${slugBrand}-distribution-formats-${todayIso}`}
                getAiText={() => formatDistributionAndFormatsForAi(brand, distBuckets, typeBreakdown)}
                getCsv={() => tiersAndFormatsToCsv(distBuckets, typeBreakdown)}
                getXlsxSheets={() => tiersAndFormatsToSheets(distBuckets, typeBreakdown)}
              />
            </div>
            <div className="mt-3 space-y-2.5">
              {distBuckets.map((b) => (
                <div key={b.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#171715] dark:text-[#F5F4EF]">
                      {b.label}{" "}
                      <span className="font-mono text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                        ({b.rangeLabel})
                      </span>
                    </span>
                    <span className="font-mono font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {b.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F2EE] dark:bg-[#262622]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(b.count > 0 ? 5 : 0, (b.count / totalBucketCount) * 100)}%`,
                        backgroundColor: b.color,
                      }}
                    />
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-[#5F5E5A] dark:text-[#A3A199]">
                    {b.totalViews.toLocaleString()} total · {b.avgViews.toLocaleString()} avg views
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#ECEAE4] pt-4 dark:border-[#2B2B27]">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#5F5E5A] dark:text-[#A3A199]">
              Format Breakdown
            </p>
            <div className="space-y-2">
              {typeBreakdown.map((t) => (
                <div
                  key={t.type}
                  className="flex items-center justify-between rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 text-xs dark:border-[#2B2B27] dark:bg-[#141412]"
                >
                  <div>
                    <span className="font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {t.type}
                    </span>
                    <span className="ml-1.5 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                      ({t.count})
                    </span>
                  </div>
                  <div className="text-right font-mono text-[11px]">
                    <div className="font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {t.totalViews.toLocaleString()} views
                    </div>
                    <div className="text-[#5F5E5A] dark:text-[#A3A199]">
                      avg {t.avgViews.toLocaleString()} · +{t.totalNetFollows}f
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Full Post-Level Content Performance Table */}
      <section className="rounded-xl border border-[#E5E3DC] bg-white p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
              Content Performance Table ({filteredPosts.length} of {posts.length} posts)
            </h2>
            <p className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
              Click any column header to sort · click post titles to open on Facebook
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[#E5E3DC] bg-[#F7F6F2] p-0.5 text-[11px] dark:border-[#2E2E2A] dark:bg-[#111110]">
              {(["All", "Reel", "Photo"] as const).map((t) => {
                const count =
                  t === "All"
                    ? posts.length
                    : t === "Reel"
                      ? kpis.reelCount
                      : kpis.photoCount;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      typeFilter === t ? activePillClass : "text-[#5F5E5A] dark:text-[#A3A199]"
                    }`}
                  >
                    {t === "All" ? `All (${count})` : `${t}s (${count})`}
                  </button>
                );
              })}
            </div>
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#5F5E5A]" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter title or date..."
                className="w-44 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] py-1 pl-8 pr-2.5 text-xs text-[#171715] dark:border-[#2E2E2A] dark:bg-[#141412] dark:text-[#F5F4EF]"
              />
            </label>
            <ChartActionBar
              compact
              label={`Content Performance Table (${filteredPosts.length} posts)`}
              fileSlug={`${slugBrand}-content-posts-${typeFilter.toLowerCase()}-${todayIso}`}
              getAiText={() =>
                formatContentPostsForAi(
                  brand,
                  filteredPosts,
                  searchQuery.trim()
                    ? `${typeFilter}, search: "${searchQuery.trim()}"`
                    : `${typeFilter} posts`
                )
              }
              getCsv={() => serializeContentPostsCsv(filteredPosts)}
              getXlsxSheets={() => [contentPostsToSheet(filteredPosts)]}
            />
          </div>
        </div>

        <div className="max-h-[420px] overflow-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-white dark:bg-[#1A1A18]">
              <tr className="border-b border-[#E5E3DC] font-mono text-[10px] uppercase tracking-wider text-[#5F5E5A] dark:border-[#2E2E2A] dark:text-[#A3A199]">
                <th className="py-2 pr-3">
                  <button type="button" onClick={() => handleSort("publishTime")} className="inline-flex items-center gap-1 hover:text-[#171715] dark:hover:text-[#F5F4EF]">
                    Published
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Type</th>
                {(
                  [
                    ["views", "Views"],
                    ["impressions", "Impr."],
                    ["viewers", "Viewers"],
                    ["avgSecondsViewed", "Avg Watch"],
                    ["interactions", "Inter."],
                    ["reactions", "React."],
                    ["netFollows", "Follows"],
                    ["distribution", "Dist."],
                  ] as const
                ).map(([key, label]) => (
                  <th key={key} className="py-2 pr-2 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort(key)}
                      className={`inline-flex items-center justify-end gap-1 hover:text-[#171715] dark:hover:text-[#F5F4EF] ${
                        sortKey === key ? "font-bold text-[#171715] dark:text-[#F5F4EF]" : ""
                      }`}
                    >
                      {label}
                      {sortKey === key && <span>{sortDesc ? "↓" : "↑"}</span>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#2A2A26]">
              {filteredPosts.map((post) => (
                <tr key={post.postId} className="hover:bg-[#FAF9F6] dark:hover:bg-[#222220]/50">
                  <td className="whitespace-nowrap py-2 pr-3 font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                    {post.publishTime}
                  </td>
                  <td className="max-w-[290px] py-2 pr-3">
                    {post.permalink ? (
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex max-w-full items-center gap-1 font-medium text-[#171715] hover:underline dark:text-[#F5F4EF]"
                        title={post.title}
                      >
                        <span className="truncate">{post.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="truncate text-[#171715] dark:text-[#F5F4EF]">{post.title}</span>
                    )}
                  </td>
                  <td className="py-2 pr-3">
                    <span className="rounded bg-[#F3F2EE] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#5F5E5A] dark:bg-[#262622] dark:text-[#A3A199]">
                      {post.postType}
                    </span>
                  </td>
                  <td className="py-2 pr-2 text-right font-mono font-semibold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
                    {post.views.toLocaleString()}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                    {post.impressions.toLocaleString()}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                    {post.viewers.toLocaleString()}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                    {formatMetricVal(post.avgSecondsViewed, true)}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                    {post.interactions.toLocaleString()}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
                    {post.reactions.toLocaleString()}
                  </td>
                  <td className="py-2 pr-2 text-right font-mono font-semibold tabular-nums text-[#166534] dark:text-[#86EFAC]">
                    {post.netFollows > 0 ? `+${post.netFollows}` : "0"}
                  </td>
                  <td className="py-2 pr-2 text-right">
                    <span
                      className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getDistributionBadgeClass(
                        post.distribution
                      )}`}
                    >
                      {post.distribution}
                    </span>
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
