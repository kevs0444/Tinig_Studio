import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  INSIGHTS_REPORT_LABELS,
  PIXEL_CORTEX_SEEDED_INSIGHTS,
  PIXEL_CORTEX_SEEDED_POSTS,
  SYSTEM_SHAPERS_SEEDED_INSIGHTS,
  SYSTEM_SHAPERS_SEEDED_POSTS,
} from "../data/insightsData";
import {
  buildFullAiInsightsReport,
  buildFullInsightsJson,
  buildFullWorkbookSheets,
  formatContentPostsForAi,
  formatDistributionAndFormatsForAi,
  formatFunnelAndEngagementForAi,
  formatLeaderboardForAi,
  formatLifetimeKpisForAi,
  formatPublishHoursForAi,
  formatTimeSeriesForAi,
  funnelToCsv,
  leaderboardToCsv,
  lifetimeKpisToCsv,
  publishHoursToCsv,
  tiersAndFormatsToCsv,
} from "./insightsAiExport";
import {
  aggregateInsightRows,
  computeAggregatedKpis,
  computeContentSummaryKpis,
  computeDistributionBuckets,
  computePostTypeBreakdown,
  computePublishHourStats,
  filterInsightsByRange,
} from "./metaInsightsCsv";
import { buildXlsxWorkbook } from "./xlsxExport";

describe("AI-friendly Insights Copy & Multi-Format Exports (.xlsx / .csv / .md / .json)", () => {
  const ssViews = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "all");
  const ssPoints = aggregateInsightRows(ssViews, "daily");
  const ssKpis = computeAggregatedKpis(ssPoints, ssViews, "daily");
  const ssInput = {
    brand: "system_shapers" as const,
    metric: "Views",
    granularity: "daily" as const,
    rangeLabel: "Dec 7 – Dec 26 · 20 days",
    reportLabel: INSIGHTS_REPORT_LABELS.system_shapers,
    points: ssPoints,
    kpis: ssKpis,
    contentPosts: SYSTEM_SHAPERS_SEEDED_POSTS,
  };

  const pcViews = filterInsightsByRange(PIXEL_CORTEX_SEEDED_INSIGHTS, "Views", "all");
  const pcPoints = aggregateInsightRows(pcViews, "daily");
  const pcKpis = computeAggregatedKpis(pcPoints, pcViews, "daily");
  const pcInput = {
    brand: "pixel_cortex" as const,
    metric: "Views",
    granularity: "daily" as const,
    rangeLabel: "Nov 26 – Dec 25 · 30 days",
    reportLabel: INSIGHTS_REPORT_LABELS.pixel_cortex,
    points: pcPoints,
    kpis: pcKpis,
    contentPosts: PIXEL_CORTEX_SEEDED_POSTS,
  };

  it("generates accurate AI-friendly Markdown for every System Shapers chart and full report", () => {
    const contentKpis = computeContentSummaryKpis(SYSTEM_SHAPERS_SEEDED_POSTS);
    const hours = computePublishHourStats(SYSTEM_SHAPERS_SEEDED_POSTS);
    const buckets = computeDistributionBuckets(SYSTEM_SHAPERS_SEEDED_POSTS);
    const formats = computePostTypeBreakdown(SYSTEM_SHAPERS_SEEDED_POSTS);
    const top10 = [...SYSTEM_SHAPERS_SEEDED_POSTS].sort((a, b) => b.views - a.views).slice(0, 10);

    const tsMd = formatTimeSeriesForAi(ssInput);
    assert.match(tsMd, /# System Shapers — Views \(DAILY\)/);
    assert.match(tsMd, /52,468/);
    assert.match(tsMd, /\| Period \| Start \| End \| Value \|/);

    const kpiMd = formatLifetimeKpisForAi("system_shapers", contentKpis);
    assert.match(kpiMd, /45,738/);
    assert.match(kpiMd, /1\.33%/);
    assert.match(kpiMd, /\+57 net follows/);

    const funnelMd = formatFunnelAndEngagementForAi("system_shapers", contentKpis);
    assert.match(funnelMd, /Total Views \| 52,468/);
    assert.match(funnelMd, /Reactions \| 718/);

    const hourMd = formatPublishHoursForAi("system_shapers", hours, "medianViews", "pht");
    assert.match(hourMd, /12:00 PM/);
    assert.match(hourMd, /20:00 PT/);
    assert.match(hourMd, /\| Upload Hour \| Meta PT \| Posts \| Total Views \| Avg Views \| Median Views \|/);

    const leaderMd = formatLeaderboardForAi("system_shapers", top10, "views");
    assert.match(leaderMd, /7,636/);
    assert.match(leaderMd, /https:\/\/www\.facebook\.com\/reel\//);

    const tierMd = formatDistributionAndFormatsForAi("system_shapers", buckets, formats);
    assert.match(tierMd, /Breakout \/ Viral/);
    assert.match(tierMd, /\| Reel \| 40 \|/);

    const postsMd = formatContentPostsForAi("system_shapers", SYSTEM_SHAPERS_SEEDED_POSTS);
    assert.match(postsMd, /43 posts/);

    const fullMd = buildFullAiInsightsReport(ssInput);
    assert.match(fullMd, /Suggested prompt:/);
    assert.doesNotMatch(fullMd, /\bNaN\b|\bundefined\b/);
    assert.doesNotMatch(fullMd, /Pixel Cortex/);
  });

  it("keeps Pixel Cortex AI report and JSON strictly isolated with zero System Shapers data", () => {
    const pcMd = buildFullAiInsightsReport(pcInput);
    assert.match(pcMd, /# Pixel Cortex — Views \(DAILY\)/);
    assert.match(pcMd, /3,674/);
    assert.doesNotMatch(pcMd, /System Shapers/);
    assert.doesNotMatch(pcMd, /52,468/);

    const pcJson = JSON.parse(buildFullInsightsJson(pcInput));
    assert.equal(pcJson.brand, "pixel_cortex");
    assert.equal(pcJson.view.kpis.total, 3674);
    assert.equal(pcJson.contentSummary, null);

    const ssJson = JSON.parse(buildFullInsightsJson(ssInput));
    assert.equal(ssJson.brand, "system_shapers");
    assert.equal(ssJson.view.kpis.total, 52468);
    assert.equal(ssJson.contentSummary.posts.length, 43);
  });

  it("generates clean per-chart CSV strings", () => {
    const contentKpis = computeContentSummaryKpis(SYSTEM_SHAPERS_SEEDED_POSTS);
    assert.match(lifetimeKpisToCsv(contentKpis), /^KPI,Value,Notes\n/);
    assert.match(funnelToCsv(contentKpis), /^Section,Metric,Count,Share \(%\)\n/);
    assert.match(publishHoursToCsv(computePublishHourStats(SYSTEM_SHAPERS_SEEDED_POSTS)), /^Upload Hour \(Display\),Meta PT Hour,Posts,Total Views,Avg Views,Median Views,/);
    assert.match(leaderboardToCsv(SYSTEM_SHAPERS_SEEDED_POSTS.slice(0, 10)), /^Rank,Publish Time,Type,Title,/);
    assert.match(
      tiersAndFormatsToCsv(
        computeDistributionBuckets(SYSTEM_SHAPERS_SEEDED_POSTS),
        computePostTypeBreakdown(SYSTEM_SHAPERS_SEEDED_POSTS)
      ),
      /^Group,Label,Range,Posts,/
    );
  });

  it("builds a valid multi-sheet OOXML .xlsx ZIP workbook with zero external dependencies", () => {
    const ssSheets = buildFullWorkbookSheets(ssInput);
    assert.equal(ssSheets.length, 8);
    const bytes = buildXlsxWorkbook(ssSheets);
    assert.ok(bytes.length > 5000);
    // ZIP local file header magic: PK\x03\x04
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);
    assert.equal(bytes[2], 0x03);
    assert.equal(bytes[3], 0x04);

    const rawText = new TextDecoder("latin1").decode(bytes);
    assert.ok(rawText.includes("[Content_Types].xml"));
    assert.ok(rawText.includes("xl/workbook.xml"));
    assert.ok(rawText.includes("xl/styles.xml"));
    assert.ok(rawText.includes("xl/worksheets/sheet8.xml"));
    assert.ok(rawText.includes('name="Summary KPIs"'));
    assert.ok(rawText.includes('name="Content Posts"'));

    const pcSheets = buildFullWorkbookSheets(pcInput);
    assert.equal(pcSheets.length, 2); // Summary KPIs + Time Series
    const pcBytes = buildXlsxWorkbook(pcSheets);
    assert.equal(pcBytes[0], 0x50);
    assert.equal(pcBytes[1], 0x4b);
  });
});
