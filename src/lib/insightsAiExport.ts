import type {
  AggregatedInsightPoint,
  ContentPostInsight,
  InsightGranularity,
  StudioBrand,
} from "@/types";
import {
  type AggregatedInsightKpis,
  type ContentSummaryKpis,
  type DistributionBucket,
  type PostTypeSummary,
  type PublishHourStat,
  type PublishHourTimezone,
  computeContentSummaryKpis,
  computeDistributionBuckets,
  computePostTypeBreakdown,
  computePublishHourStats,
} from "./metaInsightsCsv";
import type { XlsxSheet } from "./xlsxExport";

function brandDisplayName(brand: StudioBrand): string {
  return brand === "pixel_cortex" ? "Pixel Cortex" : "System Shapers";
}

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  return [
    headers.map(csvCell).join(","),
    ...rows.map((r) => r.map(csvCell).join(",")),
  ].join("\n") + "\n";
}

function mdCell(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined || raw === "") return "—";
  return String(raw).replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function fmtNum(val: number): string {
  return Number.isInteger(val) ? val.toLocaleString() : val.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/* ==================== 1. Primary Time Series ==================== */

export interface TimeSeriesExportInput {
  brand: StudioBrand;
  metric: string;
  granularity: InsightGranularity;
  rangeLabel: string;
  reportLabel: string;
  points: AggregatedInsightPoint[];
  kpis: AggregatedInsightKpis;
}

export function formatTimeSeriesForAi(input: TimeSeriesExportInput): string {
  const lines: string[] = [
    `# ${brandDisplayName(input.brand)} — ${input.metric} (${input.granularity.toUpperCase()})`,
    `- Report: ${input.reportLabel}`,
    `- Date Filter: ${input.rangeLabel}`,
    `- Total ${input.metric}: ${fmtNum(input.kpis.total)} (${input.kpis.activeDays}/${input.kpis.dayCount} active days)`,
    `- ${input.granularity === "monthly" ? "Monthly" : input.granularity === "weekly" ? "Weekly" : "Daily"} Average: ${fmtNum(input.kpis.periodAvg)}`,
    `- Peak ${input.granularity === "monthly" ? "Month" : input.granularity === "weekly" ? "Week" : "Day"}: ${input.kpis.peakPeriod ? `${input.kpis.peakPeriod.fullLabel} (${fmtNum(input.kpis.peakPeriod.value)})` : "None"}`,
    `- Trend (${input.kpis.trendLabel}): ${input.kpis.trendPct !== null ? `${input.kpis.trendPct > 0 ? "+" : ""}${input.kpis.trendPct}%` : "N/A"}`,
    "",
    "| Period | Start | End | Value | Change vs Prev | Days |",
    "| --- | --- | --- | ---: | ---: | ---: |",
  ];

  input.points.forEach((p, idx) => {
    const prev = idx > 0 ? input.points[idx - 1].value : null;
    const delta = prev !== null ? Math.round((p.value - prev) * 100) / 100 : null;
    const deltaStr = delta === null ? "—" : `${delta > 0 ? "+" : ""}${fmtNum(delta)}`;
    lines.push(
      `| ${mdCell(p.label)} | ${p.dateStart} | ${p.dateEnd} | ${fmtNum(p.value)} | ${deltaStr} | ${p.dayCount} |`
    );
  });

  return lines.join("\n");
}

export function timeSeriesToSheet(input: TimeSeriesExportInput): XlsxSheet {
  return {
    name: `${input.metric} (${input.granularity})`,
    headers: ["Period", "Start Date", "End Date", "Metric", "Value", "Change vs Prev", "Days", "Source File"],
    rows: input.points.map((p, idx) => {
      const prev = idx > 0 ? input.points[idx - 1].value : null;
      const delta = prev !== null ? Math.round((p.value - prev) * 100) / 100 : "";
      return [p.label, p.dateStart, p.dateEnd, p.metric, p.value, delta, p.dayCount, p.sourceFile || ""];
    }),
  };
}

/* ==================== 2. Lifetime KPIs ==================== */

export function formatLifetimeKpisForAi(brand: StudioBrand, kpis: ContentSummaryKpis): string {
  const lines = [
    `## ${brandDisplayName(brand)} — Key Lifetime Performance KPIs`,
    `- Posts Analyzed: ${kpis.postCount} (${kpis.reelCount} Reels, ${kpis.photoCount} Photos${kpis.otherCount ? `, ${kpis.otherCount} Other` : ""})`,
    `- Total Views: ${kpis.totalViews.toLocaleString()} (avg ${kpis.avgViewsPerPost.toLocaleString()} / post)`,
    `- Impressions: ${kpis.totalImpressions.toLocaleString()}`,
    `- Unique Viewers: ${kpis.totalViewers.toLocaleString()} (${kpis.viewsPerViewer}× views/viewer replay ratio)`,
    `- Engagement Rate: ${kpis.engagementRatePct.toFixed(2)}% (${kpis.totalInteractions.toLocaleString()} interactions)`,
    `- Actions: ${kpis.totalReactions.toLocaleString()} reactions · ${kpis.totalComments.toLocaleString()} comments · ${kpis.totalSaves.toLocaleString()} saves · ${kpis.totalShares.toLocaleString()} shares`,
    `- Follower Conversion: +${kpis.totalNetFollows.toLocaleString()} net follows (${kpis.followsPer1kViewers.toFixed(2)} per 1K viewers)`,
    `- Reel Watch Time: ${kpis.totalWatchHours} hrs (${kpis.totalSecondsViewed.toLocaleString()} sec) · ${kpis.avgSecondsPerReelView.toFixed(1)}s/view · ${kpis.avgSecondsPerReelViewer.toFixed(1)}s/viewer${kpis.avgReelCompletionPct !== null ? ` · ${kpis.avgReelCompletionPct}% avg completion` : ""}`,
    `- Breakout Posts (≥ +3×): ${kpis.viralPostCount}`,
    ...(kpis.peakPost
      ? [`- Top Viewed Post: "${kpis.peakPost.title}" (${kpis.peakPost.publishDate}) — ${kpis.peakPost.views.toLocaleString()} views, +${kpis.peakPost.netFollows} follows`]
      : []),
  ];
  return lines.join("\n");
}

export function lifetimeKpisToRows(kpis: ContentSummaryKpis): (string | number)[][] {
  return [
    ["Total Posts", kpis.postCount, `${kpis.reelCount} Reels, ${kpis.photoCount} Photos`],
    ["Total Views", kpis.totalViews, `Avg ${kpis.avgViewsPerPost.toLocaleString()} per post`],
    ["Impressions", kpis.totalImpressions, ""],
    ["Unique Viewers", kpis.totalViewers, `${kpis.viewsPerViewer}x views/viewer`],
    ["Interactions", kpis.totalInteractions, `${kpis.engagementRatePct.toFixed(2)}% engagement rate`],
    ["Reactions", kpis.totalReactions, ""],
    ["Comments", kpis.totalComments, ""],
    ["Saves", kpis.totalSaves, ""],
    ["Shares", kpis.totalShares, ""],
    ["Net Follows", kpis.totalNetFollows, `${kpis.followsPer1kViewers.toFixed(2)} per 1K viewers`],
    ["Total Watch Time (hours)", kpis.totalWatchHours, `${kpis.totalSecondsViewed.toLocaleString()} seconds`],
    ["Avg Watch per Reel View (sec)", kpis.avgSecondsPerReelView, ""],
    ["Avg Watch per Reel Viewer (sec)", kpis.avgSecondsPerReelViewer, kpis.avgReelCompletionPct !== null ? `${kpis.avgReelCompletionPct}% avg completion` : ""],
    ["Breakout Posts (>= +3x)", kpis.viralPostCount, ""],
  ];
}

export function lifetimeKpisToCsv(kpis: ContentSummaryKpis): string {
  return toCsv(["KPI", "Value", "Notes"], lifetimeKpisToRows(kpis));
}

export function lifetimeKpisToSheet(kpis: ContentSummaryKpis): XlsxSheet {
  return {
    name: "Lifetime KPIs",
    headers: ["KPI", "Value", "Notes"],
    rows: lifetimeKpisToRows(kpis),
  };
}

/* ==================== 3. Funnel & Engagement Mix ==================== */

export function formatFunnelAndEngagementForAi(brand: StudioBrand, kpis: ContentSummaryKpis): string {
  const actionItems = [
    ["Reactions", kpis.totalReactions],
    ["Comments", kpis.totalComments],
    ["Saves", kpis.totalSaves],
    ["Shares", kpis.totalShares],
    ["Net Follows", kpis.totalNetFollows],
  ] as const;
  const totalActions = Math.max(
    actionItems.reduce((s, [, v]) => s + v, 0),
    1
  );

  return [
    `## ${brandDisplayName(brand)} — Reach Funnel & Engagement Mix`,
    "",
    "| Funnel Stage | Count | Relative Ratio |",
    "| --- | ---: | --- |",
    `| Total Views | ${kpis.totalViews.toLocaleString()} | 100% base |`,
    `| Impressions | ${kpis.totalImpressions.toLocaleString()} | ${((kpis.totalImpressions / Math.max(kpis.totalViews, 1)) * 100).toFixed(1)}% of views |`,
    `| Unique Viewers | ${kpis.totalViewers.toLocaleString()} | ${kpis.viewsPerViewer}× avg replays |`,
    "",
    "| Action Type | Count | Share of Actions |",
    "| --- | ---: | ---: |",
    ...actionItems.map(
      ([label, count]) =>
        `| ${label} | ${count.toLocaleString()} | ${((count / totalActions) * 100).toFixed(1)}% |`
    ),
  ].join("\n");
}

function funnelRows(kpis: ContentSummaryKpis): (string | number)[][] {
  const totalActions = Math.max(
    kpis.totalReactions + kpis.totalComments + kpis.totalSaves + kpis.totalShares + kpis.totalNetFollows,
    1
  );
  return [
    ["Funnel", "Total Views", kpis.totalViews, 100],
    ["Funnel", "Impressions", kpis.totalImpressions, Number(((kpis.totalImpressions / Math.max(kpis.totalViews, 1)) * 100).toFixed(1))],
    ["Funnel", "Unique Viewers", kpis.totalViewers, Number(((kpis.totalViewers / Math.max(kpis.totalViews, 1)) * 100).toFixed(1))],
    ["Action", "Reactions", kpis.totalReactions, Number(((kpis.totalReactions / totalActions) * 100).toFixed(1))],
    ["Action", "Comments", kpis.totalComments, Number(((kpis.totalComments / totalActions) * 100).toFixed(1))],
    ["Action", "Saves", kpis.totalSaves, Number(((kpis.totalSaves / totalActions) * 100).toFixed(1))],
    ["Action", "Shares", kpis.totalShares, Number(((kpis.totalShares / totalActions) * 100).toFixed(1))],
    ["Action", "Net Follows", kpis.totalNetFollows, Number(((kpis.totalNetFollows / totalActions) * 100).toFixed(1))],
  ];
}

export function funnelToCsv(kpis: ContentSummaryKpis): string {
  return toCsv(["Section", "Metric", "Count", "Share (%)"], funnelRows(kpis));
}

export function funnelToSheet(kpis: ContentSummaryKpis): XlsxSheet {
  return {
    name: "Funnel & Engagement",
    headers: ["Section", "Metric", "Count", "Share (%)"],
    rows: funnelRows(kpis),
  };
}

/* ==================== 4. Publish Hours ==================== */

export function formatPublishHoursForAi(
  brand: StudioBrand,
  hourStats: PublishHourStat[],
  sortMetric: "avgViews" | "totalViews" | "medianViews",
  timezone: PublishHourTimezone = "pht"
): string {
  const best =
    hourStats.length > 0
      ? hourStats.reduce((b, c) => (c[sortMetric] > b[sortMetric] ? c : b))
      : null;
  const tzLabel =
    timezone === "pht"
      ? "Philippine Time · PHT (UTC+8), converted from Meta Pacific Time"
      : "Raw Meta Export Time (America/Los_Angeles · PT)";
  const metricName =
    sortMetric === "medianViews"
      ? "Median Views"
      : sortMetric === "totalViews"
        ? "Total Views"
        : "Avg Views";

  return [
    `## ${brandDisplayName(brand)} — Best Time to Post (${tzLabel})`,
    ...(best
      ? [`- Top Slot (${metricName}): **${best.label}** (${best.metaPtLabel}) — ${best[sortMetric].toLocaleString()} views across ${best.postCount} post(s), +${best.netFollows} follows`]
      : []),
    "",
    "| Upload Hour | Meta PT | Posts | Total Views | Avg Views | Median Views | Net Follows | Eng. Rate (%) |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...hourStats.map(
      (h) =>
        `| ${h.label} | ${h.metaPtLabel} | ${h.postCount} | ${h.totalViews.toLocaleString()} | ${h.avgViews.toLocaleString()} | ${h.medianViews.toLocaleString()} | +${h.netFollows} | ${h.engagementRatePct.toFixed(2)}% |`
    ),
  ].join("\n");
}

export function publishHoursToCsv(hourStats: PublishHourStat[]): string {
  return toCsv(
    ["Upload Hour (Display)", "Meta PT Hour", "Posts", "Total Views", "Avg Views", "Median Views", "Net Follows", "Engagement Rate (%)"],
    hourStats.map((h) => [
      h.label,
      h.metaPtLabel,
      h.postCount,
      h.totalViews,
      h.avgViews,
      h.medianViews,
      h.netFollows,
      h.engagementRatePct,
    ])
  );
}

export function publishHoursToSheet(hourStats: PublishHourStat[]): XlsxSheet {
  return {
    name: "Publish Hours (PHT)",
    headers: ["Upload Hour (Display)", "Meta PT Hour", "Posts", "Total Views", "Avg Views", "Median Views", "Net Follows", "Engagement Rate (%)"],
    rows: hourStats.map((h) => [
      h.label,
      h.metaPtLabel,
      h.postCount,
      h.totalViews,
      h.avgViews,
      h.medianViews,
      h.netFollows,
      h.engagementRatePct,
    ]),
  };
}

/* ==================== 5. Top 10 Posts Leaderboard ==================== */

export function formatLeaderboardForAi(
  brand: StudioBrand,
  posts: ContentPostInsight[],
  metric: "views" | "netFollows" | "interactions" | "avgSecondsViewed"
): string {
  const metricLabel =
    metric === "views"
      ? "Views"
      : metric === "netFollows"
        ? "Net Follows"
        : metric === "interactions"
          ? "Interactions"
          : "Avg Watch (sec)";
  return [
    `## ${brandDisplayName(brand)} — Top ${posts.length} Posts by ${metricLabel}`,
    "",
    `| Rank | Date | Type | Title | ${metricLabel} | Distribution | Link |`,
    "| ---: | --- | --- | --- | ---: | --- | --- |",
    ...posts.map((p, i) => {
      const val =
        metric === "avgSecondsViewed"
          ? p.avgSecondsViewed !== null
            ? `${p.avgSecondsViewed.toFixed(1)}s`
            : "—"
          : Number(p[metric] ?? 0).toLocaleString();
      return `| ${i + 1} | ${p.publishDate} | ${p.postType} | ${mdCell(p.title)} | ${val} | ${mdCell(p.distribution)} | ${p.permalink || "—"} |`;
    }),
  ].join("\n");
}

export function leaderboardToCsv(posts: ContentPostInsight[]): string {
  return toCsv(
    ["Rank", "Publish Time", "Type", "Title", "Views", "Impressions", "Interactions", "Net Follows", "Avg Watch (sec)", "Distribution", "Permalink"],
    posts.map((p, i) => [
      i + 1,
      p.publishTime,
      p.postType,
      p.title,
      p.views,
      p.impressions,
      p.interactions,
      p.netFollows,
      p.avgSecondsViewed ?? "",
      p.distribution,
      p.permalink,
    ])
  );
}

export function leaderboardToSheet(posts: ContentPostInsight[], sheetName = "Top 10 Posts"): XlsxSheet {
  return {
    name: sheetName,
    headers: ["Rank", "Publish Time", "Type", "Title", "Views", "Impressions", "Viewers", "Interactions", "Reactions", "Net Follows", "Avg Watch (sec)", "Distribution", "Permalink"],
    rows: posts.map((p, i) => [
      i + 1,
      p.publishTime,
      p.postType,
      p.title,
      p.views,
      p.impressions,
      p.viewers,
      p.interactions,
      p.reactions,
      p.netFollows,
      p.avgSecondsViewed ?? "",
      p.distribution,
      p.permalink,
    ]),
  };
}

/* ==================== 6. Distribution Tiers & Format Breakdown ==================== */

export function formatDistributionAndFormatsForAi(
  brand: StudioBrand,
  buckets: DistributionBucket[],
  formats: PostTypeSummary[]
): string {
  return [
    `## ${brandDisplayName(brand)} — Distribution Multiplier Tiers`,
    "",
    "| Tier | Range | Posts | Total Views | Avg Views |",
    "| --- | --- | ---: | ---: | ---: |",
    ...buckets.map(
      (b) =>
        `| ${b.label} | ${b.rangeLabel} | ${b.count} | ${b.totalViews.toLocaleString()} | ${b.avgViews.toLocaleString()} |`
    ),
    "",
    `## ${brandDisplayName(brand)} — Format Breakdown`,
    "",
    "| Format | Posts | Total Views | Avg Views | Interactions | Net Follows |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
    ...formats.map(
      (f) =>
        `| ${f.type} | ${f.count} | ${f.totalViews.toLocaleString()} | ${f.avgViews.toLocaleString()} | ${f.totalInteractions.toLocaleString()} | +${f.totalNetFollows} |`
    ),
  ].join("\n");
}

export function tiersAndFormatsToCsv(
  buckets: DistributionBucket[],
  formats: PostTypeSummary[]
): string {
  const rows: (string | number)[][] = [
    ...buckets.map((b) => ["Distribution Tier", b.label, b.rangeLabel, b.count, b.totalViews, b.avgViews, "", ""]),
    ...formats.map((f) => ["Format", f.type, "", f.count, f.totalViews, f.avgViews, f.totalInteractions, f.totalNetFollows]),
  ];
  return toCsv(
    ["Group", "Label", "Range", "Posts", "Total Views", "Avg Views", "Interactions", "Net Follows"],
    rows
  );
}

export function tiersAndFormatsToSheets(
  buckets: DistributionBucket[],
  formats: PostTypeSummary[]
): XlsxSheet[] {
  return [
    {
      name: "Distribution Tiers",
      headers: ["Tier", "Range", "Posts", "Total Views", "Avg Views"],
      rows: buckets.map((b) => [b.label, b.rangeLabel, b.count, b.totalViews, b.avgViews]),
    },
    {
      name: "Format Breakdown",
      headers: ["Format", "Posts", "Total Views", "Avg Views", "Interactions", "Net Follows"],
      rows: formats.map((f) => [
        f.type,
        f.count,
        f.totalViews,
        f.avgViews,
        f.totalInteractions,
        f.totalNetFollows,
      ]),
    },
  ];
}

/* ==================== 7. Full Content Posts Table ==================== */

export function formatContentPostsForAi(
  brand: StudioBrand,
  posts: ContentPostInsight[],
  filterNote = "All posts"
): string {
  return [
    `## ${brandDisplayName(brand)} — Content Performance Table (${posts.length} posts · ${filterNote})`,
    "",
    "| Published | Type | Title | Views | Impr. | Viewers | Avg Watch | Inter. | React. | Follows | Dist. |",
    "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |",
    ...posts.map(
      (p) =>
        `| ${p.publishTime} | ${p.postType} | ${mdCell(p.title)} | ${p.views.toLocaleString()} | ${p.impressions.toLocaleString()} | ${p.viewers.toLocaleString()} | ${p.avgSecondsViewed !== null ? `${p.avgSecondsViewed.toFixed(1)}s` : "—"} | ${p.interactions} | ${p.reactions} | +${p.netFollows} | ${mdCell(p.distribution)} |`
    ),
  ].join("\n");
}

export function contentPostsToSheet(posts: ContentPostInsight[]): XlsxSheet {
  return {
    name: "Content Posts",
    headers: [
      "Publish Time",
      "Post Type",
      "Title",
      "Duration (sec)",
      "Views",
      "Impressions",
      "Viewers",
      "Interactions",
      "Reactions",
      "Comments",
      "Shares",
      "Saves",
      "Net Follows",
      "Avg Seconds Viewed",
      "Seconds Viewed",
      "Distribution",
      "Permalink",
    ],
    rows: posts.map((p) => [
      p.publishTime,
      p.postType,
      p.title,
      p.durationSec,
      p.views,
      p.impressions,
      p.viewers,
      p.interactions,
      p.reactions,
      p.comments,
      p.shares,
      p.saves,
      p.netFollows,
      p.avgSecondsViewed ?? "",
      p.secondsViewed ?? "",
      p.distribution,
      p.permalink,
    ]),
  };
}

/* ==================== Full Brand Report & Multi-Sheet Workbook ==================== */

export interface FullReportInput extends TimeSeriesExportInput {
  contentPosts: ContentPostInsight[];
}

export function buildFullAiInsightsReport(input: FullReportInput): string {
  const sections: string[] = [formatTimeSeriesForAi(input)];

  if (input.contentPosts.length > 0) {
    const kpis = computeContentSummaryKpis(input.contentPosts);
    const hours = computePublishHourStats(input.contentPosts);
    const buckets = computeDistributionBuckets(input.contentPosts);
    const formats = computePostTypeBreakdown(input.contentPosts);
    const top10 = [...input.contentPosts].sort((a, b) => b.views - a.views).slice(0, 10);

    sections.push(
      formatLifetimeKpisForAi(input.brand, kpis),
      formatFunnelAndEngagementForAi(input.brand, kpis),
      formatPublishHoursForAi(input.brand, hours, "medianViews", "pht"),
      formatLeaderboardForAi(input.brand, top10, "views"),
      formatDistributionAndFormatsForAi(input.brand, buckets, formats),
      formatContentPostsForAi(input.brand, input.contentPosts, "All lifetime posts")
    );
  }

  sections.push(
    "---\nSuggested prompt: Analyze the top-performing topics, best posting hours, and engagement patterns above, then propose 3 concrete next video ideas tailored to this page."
  );

  return sections.join("\n\n");
}

export function buildFullInsightsJson(input: FullReportInput): string {
  const kpis = input.contentPosts.length > 0 ? computeContentSummaryKpis(input.contentPosts) : null;
  const payload = {
    brand: input.brand,
    brandName: brandDisplayName(input.brand),
    generatedAtIso: new Date().toISOString(),
    reportLabel: input.reportLabel,
    view: {
      metric: input.metric,
      granularity: input.granularity,
      rangeLabel: input.rangeLabel,
      kpis: input.kpis,
      points: input.points,
    },
    contentSummary: kpis
      ? {
          kpis,
          publishHours: computePublishHourStats(input.contentPosts),
          distributionBuckets: computeDistributionBuckets(input.contentPosts),
          formatBreakdown: computePostTypeBreakdown(input.contentPosts),
          posts: input.contentPosts,
        }
      : null,
  };
  return JSON.stringify(payload, null, 2);
}

export function buildFullWorkbookSheets(input: FullReportInput): XlsxSheet[] {
  const summaryRows: (string | number)[][] = [
    ["Brand", brandDisplayName(input.brand), ""],
    ["Report", input.reportLabel, ""],
    ["Selected Metric", input.metric, ""],
    ["Grouping", input.granularity, ""],
    ["Date Filter", input.rangeLabel, ""],
    [`Total ${input.metric}`, input.kpis.total, `${input.kpis.activeDays}/${input.kpis.dayCount} active days`],
    ["Period Average", input.kpis.periodAvg, `${input.kpis.periodCount} periods`],
    ["Peak Period", input.kpis.peakPeriod ? input.kpis.peakPeriod.fullLabel : "None", input.kpis.peakPeriod ? input.kpis.peakPeriod.value : 0],
    ["Trend (%)", input.kpis.trendPct ?? "N/A", input.kpis.trendLabel],
  ];

  const sheets: XlsxSheet[] = [
    {
      name: "Summary KPIs",
      headers: ["Field", "Value", "Notes"],
      rows: summaryRows,
    },
    timeSeriesToSheet(input),
  ];

  if (input.contentPosts.length > 0) {
    const kpis = computeContentSummaryKpis(input.contentPosts);
    sheets.push(
      {
        name: "Lifetime KPIs",
        headers: ["KPI", "Value", "Notes"],
        rows: lifetimeKpisToRows(kpis),
      },
      funnelToSheet(kpis),
      publishHoursToSheet(computePublishHourStats(input.contentPosts)),
      ...tiersAndFormatsToSheets(
        computeDistributionBuckets(input.contentPosts),
        computePostTypeBreakdown(input.contentPosts)
      ),
      contentPostsToSheet(input.contentPosts)
    );
  }

  return sheets;
}
