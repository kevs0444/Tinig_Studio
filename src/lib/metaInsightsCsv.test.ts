import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  INSIGHTS_SHEET_TABS,
  INSIGHTS_STORAGE_KEYS,
  PIXEL_CORTEX_SEEDED_INSIGHTS,
  SYSTEM_SHAPERS_SEEDED_INSIGHTS,
} from "../data/insightsData";
import {
  aggregateInsightRows,
  computeAggregatedKpis,
  computeInsightKpis,
  decodeCsvBuffer,
  filterInsightsByRange,
  listAvailableMetrics,
  mergeInsightRows,
  parseMetaInsightsCsv,
  serializeAggregatedInsightsCsv,
  serializeCleanInsightsCsv,
} from "./metaInsightsCsv";

describe("Meta Business Suite Page Insights CSV parser & analytics", () => {
  it("decodes and parses real UTF-16 LE BOM Data/Views.csv (System Shapers) and Data/Views (1).csv (Pixel Cortex)", () => {
    const dataDir = path.resolve(process.cwd(), "..", "Data");
    const ssPath = path.join(dataDir, "Views.csv");
    const pcPath = path.join(dataDir, "Views (1).csv");

    if (fs.existsSync(ssPath)) {
      const ssBuf = fs.readFileSync(ssPath);
      const ssText = decodeCsvBuffer(ssBuf);
      const ssParsed = parseMetaInsightsCsv(ssText, "Views.csv", 1_700_000_000_000);
      assert.equal(ssParsed.metric, "Views");
      assert.equal(ssParsed.rows.length, 30);
      assert.equal(ssParsed.dateStart, "2026-11-26");
      assert.equal(ssParsed.dateEnd, "2026-12-25");
      assert.equal(ssParsed.totalValue, 32756);
      assert.equal(ssParsed.peakRow?.date, "2026-12-17");
      assert.equal(ssParsed.peakRow?.value, 11448);
    }

    if (fs.existsSync(pcPath)) {
      const pcBuf = fs.readFileSync(pcPath);
      const pcText = decodeCsvBuffer(pcBuf);
      const pcParsed = parseMetaInsightsCsv(pcText, "Views (1).csv", 1_700_000_000_000);
      assert.equal(pcParsed.metric, "Views");
      assert.equal(pcParsed.rows.length, 30);
      assert.equal(pcParsed.dateStart, "2026-11-26");
      assert.equal(pcParsed.dateEnd, "2026-12-25");
      assert.equal(pcParsed.totalValue, 3674);
      assert.equal(pcParsed.peakRow?.date, "2026-12-25");
      assert.equal(pcParsed.peakRow?.value, 1318);
    }
  });

  it("auto-detects arbitrary Meta daily metrics (Reach, Follows, 3-second views) and semicolon separators", () => {
    const sample = [
      "sep=;",
      '"Reach"',
      '"Date";"Primary"',
      '"2026-12-20T00:00:00";"1,250"',
      '"2026-12-21T00:00:00";"2,500"',
      '"2026-12-22T00:00:00";"900"',
    ].join("\r\n");

    const parsed = parseMetaInsightsCsv(sample, "Reach.csv", 1000);
    assert.equal(parsed.metric, "Reach");
    assert.equal(parsed.rows.length, 3);
    assert.equal(parsed.totalValue, 4650);
    assert.equal(parsed.peakRow?.date, "2026-12-21");
    assert.equal(parsed.peakRow?.value, 2500);
  });

  it("upserts overlapping dates cleanly without duplicates and keeps chronological order", () => {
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
  });

  it("filters ranges, computes KPIs & 7d trend, lists metrics, and round-trips Export Clean CSV", () => {
    const ss7 = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "7d");
    assert.equal(ss7.length, 7);
    assert.equal(ss7[0].date, "2026-12-19");
    assert.equal(ss7[6].date, "2026-12-25");

    const ssAllKpis = computeInsightKpis(SYSTEM_SHAPERS_SEEDED_INSIGHTS);
    assert.equal(ssAllKpis.total, 32756);
    assert.equal(ssAllKpis.peakDay?.date, "2026-12-17");
    assert.equal(ssAllKpis.peakDay?.value, 11448);
    assert.equal(typeof ssAllKpis.trendPct, "number");

    const metrics = listAvailableMetrics([
      ...SYSTEM_SHAPERS_SEEDED_INSIGHTS,
      {
        id: "2026-12-25::reach",
        date: "2026-12-25",
        metric: "Reach",
        value: 500,
        sourceFile: "Reach.csv",
        uploadedAtMs: 1,
        updatedAtMs: 1,
      },
    ]);
    assert.deepEqual(metrics, ["Views", "Reach"]);

    const exportedCsv = serializeCleanInsightsCsv(ss7);
    const reParsed = parseMetaInsightsCsv(exportedCsv, "exported.csv", 3000);
    assert.equal(reParsed.rows.length, 7);
    assert.equal(reParsed.metric, "Views");
    assert.equal(reParsed.totalValue, ss7.reduce((s, r) => s + r.value, 0));
  });

  it("maintains strict brand isolation between System Shapers and Pixel Cortex seeded insights", () => {
    assert.notEqual(INSIGHTS_STORAGE_KEYS.system_shapers, INSIGHTS_STORAGE_KEYS.pixel_cortex);
    assert.equal(INSIGHTS_SHEET_TABS.system_shapers, "SS_Insights");
    assert.equal(INSIGHTS_SHEET_TABS.pixel_cortex, "PC_Insights");
    assert.equal(SYSTEM_SHAPERS_SEEDED_INSIGHTS.length, 30);
    assert.equal(PIXEL_CORTEX_SEEDED_INSIGHTS.length, 30);
    assert.equal(
      SYSTEM_SHAPERS_SEEDED_INSIGHTS.reduce((s, r) => s + r.value, 0),
      32756
    );
    assert.equal(
      PIXEL_CORTEX_SEEDED_INSIGHTS.reduce((s, r) => s + r.value, 0),
      3674
    );
  });

  it("groups rows cleanly into Weekly and Monthly buckets while preserving exact totals", () => {
    const weekly = aggregateInsightRows(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "weekly");
    assert.ok(weekly.length >= 4 && weekly.length <= 6);
    assert.equal(
      weekly.reduce((s, p) => s + p.value, 0),
      32756
    );
    assert.equal(
      weekly.reduce((s, p) => s + p.dayCount, 0),
      30
    );

    const monthly = aggregateInsightRows(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "monthly");
    assert.equal(monthly.length, 2);
    assert.equal(monthly[0].periodKey, "2026-11");
    assert.equal(monthly[0].value, 0);
    assert.equal(monthly[1].periodKey, "2026-12");
    assert.equal(monthly[1].value, 32756);

    const weekKpis = computeAggregatedKpis(weekly, SYSTEM_SHAPERS_SEEDED_INSIGHTS, "weekly");
    assert.equal(weekKpis.total, 32756);
    assert.equal(weekKpis.trendLabel, "latest week vs prior week");
    assert.equal(typeof weekKpis.trendPct, "number");

    const weeklyCsv = serializeAggregatedInsightsCsv(weekly, SYSTEM_SHAPERS_SEEDED_INSIGHTS, "weekly");
    assert.match(weeklyCsv, /^Period,Start Date,End Date,Metric,Value,Days,Source File/);
  });

  it("supports This Month, Last Month, YTD, 90D, and Custom From/To date filters", () => {
    const thisMonth = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "this_month");
    assert.equal(thisMonth.length, 25);
    assert.equal(thisMonth[0].date, "2026-12-01");
    assert.equal(thisMonth[thisMonth.length - 1].date, "2026-12-25");

    const lastMonth = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "last_month");
    assert.equal(lastMonth.length, 5);
    assert.equal(lastMonth[0].date, "2026-11-26");
    assert.equal(lastMonth[lastMonth.length - 1].date, "2026-11-30");

    const ytd = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "ytd");
    assert.equal(ytd.length, 30);

    const custom = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "custom", {
      startDate: "2026-12-17",
      endDate: "2026-12-19",
    });
    assert.equal(custom.length, 3);
    assert.equal(
      custom.reduce((s, r) => s + r.value, 0),
      11448 + 5799 + 838
    );

    // Swapped start/end dates auto-normalize gracefully
    const swapped = filterInsightsByRange(SYSTEM_SHAPERS_SEEDED_INSIGHTS, "Views", "custom", {
      startDate: "2026-12-19",
      endDate: "2026-12-17",
    });
    assert.equal(swapped.length, 3);
  });
});
