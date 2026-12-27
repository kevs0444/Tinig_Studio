import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  INSIGHTS_CONTENT_SHEET_TABS,
  INSIGHTS_SHEET_TABS,
  INSIGHTS_STORAGE_KEYS,
  PIXEL_CORTEX_SEEDED_INSIGHTS,
  PIXEL_CORTEX_SEEDED_POSTS,
  SYSTEM_SHAPERS_SEEDED_INSIGHTS,
  SYSTEM_SHAPERS_SEEDED_POSTS,
} from "../data/insightsData";
import {
  aggregateInsightRows,
  computeAggregatedKpis,
  computeContentSummaryKpis,
  computeDistributionBuckets,
  computeInsightKpis,
  computePostTypeBreakdown,
  computePublishHourStats,
  convertMetaPtToPht,
  decodeCsvBuffer,
  filterInsightsByRange,
  listAvailableMetrics,
  mergeContentPosts,
  mergeInsightRows,
  parseMetaInsightsCsv,
  serializeAggregatedInsightsCsv,
  serializeCleanInsightsCsv,
  serializeContentPostsCsv,
} from "./metaInsightsCsv";

describe("Meta Business Suite Page Insights CSV parser & analytics", () => {
  const ssSeedViews = SYSTEM_SHAPERS_SEEDED_INSIGHTS.filter((r) => r.metric === "Views");

  it("decodes and parses real Content Summary CSV for System Shapers (43 posts, 10 metrics, multiline quotes)", () => {
    const csvPath = path.resolve(
      process.cwd(),
      "..",
      "Data",
      "Dec-01-2026_Dec-27-2026_Content_Publish time_Summary_1200975629121220.csv"
    );
    assert.ok(fs.existsSync(csvPath), "Expected Content Summary CSV in Data/");

    const buf = fs.readFileSync(csvPath);
    const text = decodeCsvBuffer(buf);
    const parsed = parseMetaInsightsCsv(
      text,
      "Dec-01-2026_Dec-27-2026_Content_Publish time_Summary_1200975629121220.csv",
      1_700_000_000_000
    );

    assert.equal(parsed.format, "content_summary");
    assert.equal(parsed.metric, "Views");
    assert.equal(parsed.contentPosts?.length, 43);
    assert.equal(parsed.rows.length, 200); // 20 publish dates * 10 metrics
    assert.equal(parsed.dateStart, "2026-12-07");
    assert.equal(parsed.dateEnd, "2026-12-26");
    assert.equal(parsed.totalValue, 52468);
    assert.equal(parsed.peakRow?.date, "2026-12-26");
    assert.equal(parsed.peakRow?.value, 12739);

    const untitled = parsed.contentPosts?.find((p) => p.postId === "122095057485582185");
    assert.ok(untitled, "Expected empty-title Photo row to be preserved");
    assert.equal(untitled?.title, "(Untitled Photo)");
    assert.equal(untitled?.avgSecondsViewed, null);
    assert.equal(untitled?.postType, "Photo");
  });

  it("computes advanced lifetime KPIs, publish-hour stats, distribution buckets, and format breakdown", () => {
    const kpis = computeContentSummaryKpis(SYSTEM_SHAPERS_SEEDED_POSTS);
    assert.equal(kpis.postCount, 43);
    assert.equal(kpis.reelCount, 40);
    assert.equal(kpis.photoCount, 3);
    assert.equal(kpis.totalViews, 52468);
    assert.equal(kpis.totalImpressions, 47932);
    assert.equal(kpis.totalViewers, 45738);
    assert.equal(kpis.totalInteractions, 698);
    assert.equal(kpis.totalReactions, 718);
    assert.equal(kpis.totalComments, 28);
    assert.equal(kpis.totalSaves, 28);
    assert.equal(kpis.totalShares, 13);
    assert.equal(kpis.totalNetFollows, 57);
    assert.equal(kpis.peakPost?.views, 7636);
    assert.ok(kpis.viralPostCount >= 4);
    assert.ok(kpis.totalWatchHours > 219 && kpis.totalWatchHours < 220);

    const hoursPht = computePublishHourStats(SYSTEM_SHAPERS_SEEDED_POSTS, "pht");
    assert.ok(hoursPht.length >= 8);
    assert.equal(
      hoursPht.reduce((s, h) => s + h.postCount, 0),
      43
    );
    const noonPht = hoursPht.find((h) => h.hour === 12);
    const sixPmPht = hoursPht.find((h) => h.hour === 18);
    assert.equal(noonPht?.label, "12:00 PM");
    assert.equal(noonPht?.metaPtLabel, "20:00 PT");
    assert.equal(noonPht?.postCount, 11);
    assert.equal(noonPht?.medianViews, 371);
    assert.equal(sixPmPht?.label, "6:00 PM");
    assert.equal(sixPmPht?.metaPtLabel, "02:00 PT");
    assert.equal(sixPmPht?.medianViews, 612);

    // DST check: winter PST (UTC-8 -> +16h) vs summer PDT (UTC-7 -> +15h)
    assert.equal(convertMetaPtToPht("2026-12-25 20:00")?.label12h, "12:00 PM");
    assert.equal(convertMetaPtToPht("2026-07-01 20:00")?.label12h, "11:00 AM");

    const buckets = computeDistributionBuckets(SYSTEM_SHAPERS_SEEDED_POSTS);
    assert.equal(
      buckets.reduce((s, b) => s + b.count, 0),
      43
    );
    assert.equal(buckets.find((b) => b.id === "unrated")?.count, 3);

    const types = computePostTypeBreakdown(SYSTEM_SHAPERS_SEEDED_POSTS);
    assert.equal(types[0].type, "Reel");
    assert.equal(types[0].count, 40);
    assert.equal(types[1].type, "Photo");
    assert.equal(types[1].count, 3);

    const exportedPostsCsv = serializeContentPostsCsv(SYSTEM_SHAPERS_SEEDED_POSTS);
    assert.match(exportedPostsCsv, /^Publish Time,Post Type,Title,Duration \(sec\),Views,/);
  });

  it("auto-detects arbitrary Meta daily metrics (Reach, Follows) and semicolon separators", () => {
    const sample = [
      "sep=;",
      '"Reach"',
      '"Date";"Primary"',
      '"2026-12-20T00:00:00";"1,250"',
      '"2026-12-21T00:00:00";"2,500"',
      '"2026-12-22T00:00:00";"900"',
    ].join("\r\n");

    const parsed = parseMetaInsightsCsv(sample, "Reach.csv", 1000);
    assert.equal(parsed.format, "daily_metric");
    assert.equal(parsed.metric, "Reach");
    assert.equal(parsed.rows.length, 3);
    assert.equal(parsed.totalValue, 4650);
    assert.equal(parsed.peakRow?.date, "2026-12-21");
    assert.equal(parsed.peakRow?.value, 2500);
  });

  it("upserts overlapping dates and posts cleanly without duplicates", () => {
    const existing = parseMetaInsightsCsv(
      'sep=,\n"Views"\n"Date","Primary"\n"2026-12-20","100"\n"2026-12-21","200"',
      "old.csv",
      1000
    ).rows;

    const incoming = parseMetaInsightsCsv(
      'sep=,\n"Views"\n"Date","Primary"\n"2026-12-21","245"\n"2026-12-22","310"',
      "new.csv",
      2000
    ).rows;

    const { merged, inserted, updated } = mergeInsightRows(existing, incoming);
    assert.equal(updated, 1);
    assert.equal(inserted, 1);
    assert.equal(merged.length, 3);
    assert.deepEqual(
      merged.map((r) => [r.date, r.value]),
      [
        ["2026-12-20", 100],
        ["2026-12-21", 245],
        ["2026-12-22", 310],
      ]
    );

    const p0 = SYSTEM_SHAPERS_SEEDED_POSTS[0];
    const postMerge = mergeContentPosts([p0], [{ ...p0, views: p0.views + 100 }]);
    assert.equal(postMerge.updated, 1);
    assert.equal(postMerge.inserted, 0);
    assert.equal(postMerge.merged[0].views, p0.views + 100);
  });

  it("filters ranges, orders preferred metrics, computes KPIs, and round-trips Export Clean CSV", () => {
    const ss7 = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "7d");
    assert.equal(ss7.length, 7);
    assert.equal(ss7[0].date, "2026-12-20");
    assert.equal(ss7[6].date, "2026-12-26");

    const ssAllKpis = computeInsightKpis(ssSeedViews);
    assert.equal(ssAllKpis.total, 52468);
    assert.equal(ssAllKpis.peakDay?.date, "2026-12-26");
    assert.equal(ssAllKpis.peakDay?.value, 12739);
    assert.equal(typeof ssAllKpis.trendPct, "number");

    const metrics = listAvailableMetrics(SYSTEM_SHAPERS_SEEDED_INSIGHTS);
    assert.equal(metrics.length, 10);
    assert.equal(metrics[0], "Views");
    assert.equal(metrics[1], "Impressions");
    assert.equal(metrics[2], "Viewers");
    assert.equal(metrics[9], "Seconds viewed");

    const exportedCsv = serializeCleanInsightsCsv(ss7);
    const reParsed = parseMetaInsightsCsv(exportedCsv, "exported.csv", 3000);
    assert.equal(reParsed.rows.length, 7);
    assert.equal(reParsed.metric, "Views");
    assert.equal(reParsed.totalValue, ss7.reduce((s, r) => s + r.value, 0));
  });

  it("maintains strict brand isolation between System Shapers and Pixel Cortex seeded insights", () => {
    assert.equal(INSIGHTS_STORAGE_KEYS.system_shapers, "tinig_studio_ss_insights_v2");
    assert.equal(INSIGHTS_STORAGE_KEYS.pixel_cortex, "tinig_studio_pc_insights_v1");
    assert.equal(INSIGHTS_SHEET_TABS.system_shapers, "SS_Insights");
    assert.equal(INSIGHTS_SHEET_TABS.pixel_cortex, "PC_Insights");
    assert.equal(INSIGHTS_CONTENT_SHEET_TABS.system_shapers, "SS_ContentPosts");
    assert.equal(INSIGHTS_CONTENT_SHEET_TABS.pixel_cortex, "PC_ContentPosts");
    assert.equal(SYSTEM_SHAPERS_SEEDED_INSIGHTS.length, 200);
    assert.equal(SYSTEM_SHAPERS_SEEDED_POSTS.length, 43);
    assert.equal(PIXEL_CORTEX_SEEDED_INSIGHTS.length, 30);
    assert.equal(PIXEL_CORTEX_SEEDED_POSTS.length, 0);
    assert.equal(
      ssSeedViews.reduce((s, r) => s + r.value, 0),
      52468
    );
    assert.equal(
      PIXEL_CORTEX_SEEDED_INSIGHTS.reduce((s, r) => s + r.value, 0),
      3674
    );
  });

  it("groups rows cleanly into Weekly and Monthly buckets while preserving exact totals", () => {
    const weekly = aggregateInsightRows(ssSeedViews, "weekly");
    assert.ok(weekly.length >= 3 && weekly.length <= 4);
    assert.equal(
      weekly.reduce((s, p) => s + p.value, 0),
      52468
    );
    assert.equal(
      weekly.reduce((s, p) => s + p.dayCount, 0),
      20
    );

    const monthly = aggregateInsightRows(ssSeedViews, "monthly");
    assert.equal(monthly.length, 1);
    assert.equal(monthly[0].periodKey, "2026-12");
    assert.equal(monthly[0].value, 52468);

    const weekKpis = computeAggregatedKpis(weekly, ssSeedViews, "weekly");
    assert.equal(weekKpis.total, 52468);
    assert.equal(weekKpis.trendLabel, "latest week vs prior week");
    assert.equal(typeof weekKpis.trendPct, "number");

    const weeklyCsv = serializeAggregatedInsightsCsv(weekly, ssSeedViews, "weekly");
    assert.match(weeklyCsv, /^Period,Start Date,End Date,Metric,Value,Days,Source File/);
  });

  it("supports This Month, Last Month, YTD, 90D, and Custom From/To date filters", () => {
    const thisMonth = filterInsightsByRange(PIXEL_CORTEX_SEEDED_INSIGHTS, "Views", "this_month");
    assert.equal(thisMonth.length, 25);
    const lastMonth = filterInsightsByRange(PIXEL_CORTEX_SEEDED_INSIGHTS, "Views", "last_month");
    assert.equal(lastMonth.length, 5);
    const ytd = filterInsightsByRange(ssSeedViews, "Views", "ytd");
    assert.equal(ytd.length, 20);

    const custom = filterInsightsByRange(ssSeedViews, "Views", "custom", {
      startDate: "2026-12-25",
      endDate: "2026-12-26",
    });
    assert.equal(custom.length, 2);
    assert.equal(
      custom.reduce((s, r) => s + r.value, 0),
      8019 + 12739
    );

    const swapped = filterInsightsByRange(ssSeedViews, "Views", "custom", {
      startDate: "2026-12-26",
      endDate: "2026-12-25",
    });
    assert.equal(swapped.length, 2);
  });
});
