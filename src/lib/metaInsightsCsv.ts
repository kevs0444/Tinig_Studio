import type {
  AggregatedInsightPoint,
  InsightCustomDateRange,
  InsightGranularity,
  InsightRangePreset,
  PageInsightRow,
  ParsedMetaCsvResult,
} from "@/types";

export interface InsightKpis {
  total: number;
  dailyAvg: number;
  peakDay: PageInsightRow | null;
  trendPct: number | null;
  activeDays: number;
  dayCount: number;
}

export interface AggregatedInsightKpis {
  total: number;
  periodAvg: number;
  peakPeriod: AggregatedInsightPoint | null;
  trendPct: number | null;
  trendLabel: string;
  activeDays: number;
  dayCount: number;
  periodCount: number;
}

/**
 * Decode Meta Business Suite CSV buffers which are frequently exported in UTF-16 LE
 * with a BOM (FF FE), as well as UTF-16 BE (FE FF), UTF-8 BOM (EF BB BF), or plain UTF-8.
 */
export function decodeCsvBuffer(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  }
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  }
  // Heuristic fallback for BOM-less UTF-16 LE (many null high bytes on ASCII headers)
  let zeroCount = 0;
  const sampleLen = Math.min(bytes.length, 64);
  for (let i = 1; i < sampleLen; i += 2) {
    if (bytes[i] === 0x00) zeroCount++;
  }
  if (sampleLen >= 8 && zeroCount >= Math.floor(sampleLen / 4)) {
    return new TextDecoder("utf-16le").decode(bytes);
  }
  return new TextDecoder("utf-8").decode(bytes);
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

export function normalizeInsightDate(raw: string): string | null {
  const s = raw.trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return `${iso[1]}-${iso[2]}-${iso[3]}`;
  }
  const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) {
    const mm = slash[1].padStart(2, "0");
    const dd = slash[2].padStart(2, "0");
    return `${slash[3]}-${mm}-${dd}`;
  }
  return null;
}

function parseNumericCell(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, "").replace(/\s+/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return null;
  return Number.isInteger(n) ? n : Math.round(n * 100) / 100;
}

function inferMetricFromFilename(filename: string): string {
  const base = filename
    .replace(/^.*[\\/]/, "")
    .replace(/\.csv$/i, "")
    .replace(/^\d{4}-\d{2}-\d{2}_/, "")
    .replace(/_(system[_-]shapers|pixel[_-]cortex)$/i, "")
    .replace(/\s*\(\d+\)\s*$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  return base || "Views";
}

function escapeCsvCell(value: string | number): string {
  const s = String(value ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function serializeCleanInsightsCsv(rows: PageInsightRow[]): string {
  const header = "Date,Metric,Value,Source File";
  const sorted = [...rows].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.metric.localeCompare(b.metric);
  });
  const lines = sorted.map((r) =>
    [
      escapeCsvCell(r.date),
      escapeCsvCell(r.metric),
      escapeCsvCell(r.value),
      escapeCsvCell(r.sourceFile || ""),
    ].join(",")
  );
  return [header, ...lines].join("\n") + "\n";
}

/**
 * Parse a Meta Business Suite daily insights CSV (e.g. `Views.csv`, `Reach.csv`, `Follows.csv`)
 * OR a previously exported clean Tinig Studio CSV (`Date,Metric,Value,Source File`).
 */
export function parseMetaInsightsCsv(
  rawText: string,
  sourceFile: string,
  nowMs: number = Date.now()
): ParsedMetaCsvResult {
  const cleanedText = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rawLines = cleanedText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length === 0) {
    throw new Error(`CSV file "${sourceFile}" is empty.`);
  }

  let delimiter = ",";
  let startIdx = 0;
  if (/^sep=./i.test(rawLines[0])) {
    const sepChar = rawLines[0].slice(4).trim();
    if (sepChar) delimiter = sepChar[0];
    startIdx = 1;
  }

  const parsedLines = rawLines.slice(startIdx).map((line) => parseCsvLine(line, delimiter));
  if (parsedLines.length < 2) {
    throw new Error(`CSV file "${sourceFile}" does not contain enough rows.`);
  }

  let detectedMetric = inferMetricFromFilename(sourceFile);
  let headerIdx = 0;

  // Meta Business Suite layout:
  //   Line 0: ["Views"]
  //   Line 1: ["Date", "Primary"]
  if (parsedLines[0].length === 1 && parsedLines[0][0].trim()) {
    detectedMetric = parsedLines[0][0].trim();
    headerIdx = 1;
  } else if (
    parsedLines[0][0].toLowerCase() !== "date" &&
    parsedLines[1]?.[0]?.toLowerCase() === "date"
  ) {
    if (parsedLines[0][0].trim()) {
      detectedMetric = parsedLines[0][0].trim();
    }
    headerIdx = 1;
  }

  if (headerIdx >= parsedLines.length) {
    throw new Error(`Could not locate a Date header row in "${sourceFile}".`);
  }

  const header = parsedLines[headerIdx].map((h) => h.trim().toLowerCase());
  const dateCol = header.indexOf("date") >= 0 ? header.indexOf("date") : 0;
  const metricCol = header.indexOf("metric");
  let valueCol = header.indexOf("value");
  if (valueCol < 0) valueCol = header.indexOf("primary");
  if (valueCol < 0) valueCol = header.indexOf("total");
  if (valueCol < 0) valueCol = dateCol === 0 ? 1 : 0;

  const warnings: string[] = [];
  const byId = new Map<string, PageInsightRow>();
  let skippedRows = 0;

  for (let i = headerIdx + 1; i < parsedLines.length; i++) {
    const cols = parsedLines[i];
    if (cols.length <= Math.max(dateCol, valueCol)) {
      skippedRows++;
      continue;
    }
    const date = normalizeInsightDate(cols[dateCol] ?? "");
    const value = parseNumericCell(cols[valueCol] ?? "");
    if (!date || value === null) {
      skippedRows++;
      continue;
    }
    const rowMetric =
      metricCol >= 0 && cols[metricCol]?.trim() ? cols[metricCol].trim() : detectedMetric;
    const id = `${date}::${rowMetric.toLowerCase()}`;
    byId.set(id, {
      id,
      date,
      metric: rowMetric,
      value,
      sourceFile,
      uploadedAtMs: nowMs,
      updatedAtMs: nowMs,
    });
  }

  const rows = Array.from(byId.values()).sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.metric.localeCompare(b.metric);
  });

  if (rows.length === 0) {
    throw new Error(
      `No valid daily rows found in "${sourceFile}". Expected Meta CSV columns ("Date","Primary") or ("Date","Metric","Value").`
    );
  }

  if (skippedRows > 0) {
    warnings.push(`Skipped ${skippedRows} non-data row${skippedRows === 1 ? "" : "s"}.`);
  }

  const primaryMetric = rows[0].metric;
  const totalValue = rows.reduce((sum, r) => sum + r.value, 0);
  const peakRow = rows.reduce<PageInsightRow | null>(
    (best, row) => (!best || row.value >= best.value ? row : best),
    null
  );

  return {
    metric: primaryMetric,
    rows,
    cleanCsvUtf8: serializeCleanInsightsCsv(rows),
    dateStart: rows[0].date,
    dateEnd: rows[rows.length - 1].date,
    totalValue,
    peakRow,
    warnings,
  };
}

/**
 * Upsert incoming rows into existing rows using composite key `${date}::${metric.toLowerCase()}`.
 */
export function mergeInsightRows(
  existing: PageInsightRow[],
  incoming: PageInsightRow[]
): { merged: PageInsightRow[]; inserted: number; updated: number } {
  const map = new Map<string, PageInsightRow>();
  for (const row of existing) {
    if (!row?.date || !row?.metric) continue;
    const key = `${row.date}::${row.metric.toLowerCase()}`;
    map.set(key, { ...row, id: key });
  }

  let inserted = 0;
  let updated = 0;

  for (const row of incoming) {
    if (!row?.date || !row?.metric) continue;
    const key = `${row.date}::${row.metric.toLowerCase()}`;
    const prev = map.get(key);
    if (prev) {
      map.set(key, {
        ...prev,
        ...row,
        id: key,
        driveFileUrl: row.driveFileUrl || prev.driveFileUrl,
        uploadedAtMs: prev.uploadedAtMs || row.uploadedAtMs,
        updatedAtMs: Math.max(prev.updatedAtMs || 0, row.updatedAtMs || Date.now()),
      });
      updated++;
    } else {
      map.set(key, { ...row, id: key });
      inserted++;
    }
  }

  const merged = Array.from(map.values()).sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.metric.localeCompare(b.metric);
  });

  return { merged, inserted, updated };
}

export function listAvailableMetrics(rows: PageInsightRow[]): string[] {
  const seen = new Map<string, string>();
  for (const row of rows) {
    const clean = (row.metric || "").trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    if (!seen.has(lower)) seen.set(lower, clean);
  }
  const metrics = Array.from(seen.values());
  metrics.sort((a, b) => {
    if (a.toLowerCase() === "views") return -1;
    if (b.toLowerCase() === "views") return 1;
    return a.localeCompare(b);
  });
  return metrics;
}

export function filterInsightsByRange(
  rows: PageInsightRow[],
  metric: string,
  range: InsightRangePreset,
  customRange?: Partial<InsightCustomDateRange>
): PageInsightRow[] {
  const target = metric.trim().toLowerCase();
  const matching = rows
    .filter((r) => r.metric.trim().toLowerCase() === target)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  if (range === "all" || matching.length === 0) return matching;

  if (range === "custom") {
    const rawStart = (customRange?.startDate || "").trim();
    const rawEnd = (customRange?.endDate || "").trim();
    const start = rawStart && rawEnd && rawStart > rawEnd ? rawEnd : rawStart;
    const end = rawStart && rawEnd && rawStart > rawEnd ? rawStart : rawEnd;
    return matching.filter((r) => {
      if (start && r.date < start) return false;
      if (end && r.date > end) return false;
      return true;
    });
  }

  const latestDateStr = matching[matching.length - 1].date;
  const latestMs = Date.parse(`${latestDateStr}T00:00:00Z`);
  if (!Number.isFinite(latestMs)) {
    return matching;
  }

  const latestDate = new Date(latestMs);
  const latestYear = latestDate.getUTCFullYear();
  const latestMonth = latestDate.getUTCMonth(); // 0-indexed

  if (range === "this_month") {
    const prefix = `${latestYear}-${String(latestMonth + 1).padStart(2, "0")}-`;
    return matching.filter((r) => r.date.startsWith(prefix));
  }

  if (range === "last_month") {
    const prevYear = latestMonth === 0 ? latestYear - 1 : latestYear;
    const prevMonth = latestMonth === 0 ? 12 : latestMonth;
    const prefix = `${prevYear}-${String(prevMonth).padStart(2, "0")}-`;
    return matching.filter((r) => r.date.startsWith(prefix));
  }

  if (range === "ytd") {
    const prefix = `${latestYear}-`;
    return matching.filter((r) => r.date.startsWith(prefix));
  }

  const days = range === "7d" ? 7 : range === "14d" ? 14 : range === "90d" ? 90 : 30;
  const cutoffMs = latestMs - (days - 1) * 86_400_000;
  return matching.filter((r) => {
    const ms = Date.parse(`${r.date}T00:00:00Z`);
    return Number.isFinite(ms) ? ms >= cutoffMs : true;
  });
}

function toIsoDateUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getMondayStartIso(isoDate: string): { weekStart: string; weekEnd: string } {
  const ms = Date.parse(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(ms)) return { weekStart: isoDate, weekEnd: isoDate };
  const dt = new Date(ms);
  const dow = dt.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  const mon = new Date(ms + diffToMon * 86_400_000);
  const sun = new Date(mon.getTime() + 6 * 86_400_000);
  return { weekStart: toIsoDateUtc(mon), weekEnd: toIsoDateUtc(sun) };
}

function formatWeekLabel(weekStart: string, weekEnd: string): string {
  const sMs = Date.parse(`${weekStart}T00:00:00Z`);
  const eMs = Date.parse(`${weekEnd}T00:00:00Z`);
  if (!Number.isFinite(sMs) || !Number.isFinite(eMs)) return `${weekStart}–${weekEnd}`;
  const sDt = new Date(sMs);
  const eDt = new Date(eMs);
  const fmtMonthDay = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  if (sDt.getUTCMonth() === eDt.getUTCMonth()) {
    return `${fmtMonthDay.format(sDt)}–${eDt.getUTCDate()}`;
  }
  return `${fmtMonthDay.format(sDt)}–${fmtMonthDay.format(eDt)}`;
}

function formatMonthLabel(yearMonth: string, longFormat = false): string {
  const ms = Date.parse(`${yearMonth}-01T00:00:00Z`);
  if (!Number.isFinite(ms)) return yearMonth;
  return new Intl.DateTimeFormat("en-US", {
    month: longFormat ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(ms));
}

/**
 * Group filtered daily rows into Daily, Weekly (Monday–Sunday), or Monthly buckets.
 */
export function aggregateInsightRows(
  rows: PageInsightRow[],
  granularity: InsightGranularity
): AggregatedInsightPoint[] {
  if (rows.length === 0) return [];
  const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  if (granularity === "daily") {
    return sorted.map((r) => ({
      id: r.id,
      periodKey: r.date,
      label: formatShortDateLabel(r.date),
      fullLabel: `${formatShortDateLabel(r.date)} (${r.date})`,
      dateStart: r.date,
      dateEnd: r.date,
      metric: r.metric,
      value: r.value,
      dayCount: 1,
      sourceFile: r.sourceFile,
      driveFileUrl: r.driveFileUrl,
    }));
  }

  const buckets = new Map<
    string,
    {
      periodKey: string;
      label: string;
      fullLabel: string;
      dateStart: string;
      dateEnd: string;
      metric: string;
      value: number;
      dayCount: number;
      sources: Set<string>;
      driveFileUrl?: string;
    }
  >();

  for (const row of sorted) {
    let periodKey = row.date;
    let label = row.date;
    let fullLabel = row.date;
    let bucketStart = row.date;
    let bucketEnd = row.date;

    if (granularity === "weekly") {
      const { weekStart, weekEnd } = getMondayStartIso(row.date);
      periodKey = weekStart;
      label = formatWeekLabel(weekStart, weekEnd);
      fullLabel = `Week of ${formatWeekLabel(weekStart, weekEnd)} (${weekStart} → ${weekEnd})`;
      bucketStart = row.date;
      bucketEnd = row.date;
    } else {
      const ym = row.date.slice(0, 7);
      periodKey = ym;
      label = formatMonthLabel(ym, false);
      fullLabel = formatMonthLabel(ym, true);
      bucketStart = row.date;
      bucketEnd = row.date;
    }

    const existing = buckets.get(periodKey);
    if (existing) {
      existing.value = Math.round((existing.value + row.value) * 100) / 100;
      existing.dayCount += 1;
      if (row.date < existing.dateStart) existing.dateStart = row.date;
      if (row.date > existing.dateEnd) existing.dateEnd = row.date;
      if (row.sourceFile) existing.sources.add(row.sourceFile);
      if (row.driveFileUrl) existing.driveFileUrl = row.driveFileUrl;
    } else {
      const sources = new Set<string>();
      if (row.sourceFile) sources.add(row.sourceFile);
      buckets.set(periodKey, {
        periodKey,
        label,
        fullLabel,
        dateStart: bucketStart,
        dateEnd: bucketEnd,
        metric: row.metric,
        value: row.value,
        dayCount: 1,
        sources,
        driveFileUrl: row.driveFileUrl,
      });
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => (a.periodKey < b.periodKey ? -1 : a.periodKey > b.periodKey ? 1 : 0))
    .map((b) => ({
      id: `${granularity}::${b.periodKey}::${b.metric.toLowerCase()}`,
      periodKey: b.periodKey,
      label: b.label,
      fullLabel: b.fullLabel,
      dateStart: b.dateStart,
      dateEnd: b.dateEnd,
      metric: b.metric,
      value: b.value,
      dayCount: b.dayCount,
      sourceFile: Array.from(b.sources).join(", "),
      driveFileUrl: b.driveFileUrl,
    }));
}

export function computeAggregatedKpis(
  points: AggregatedInsightPoint[],
  rawDailyRows: PageInsightRow[],
  granularity: InsightGranularity
): AggregatedInsightKpis {
  const dailyKpis = computeInsightKpis(rawDailyRows);
  if (points.length === 0) {
    return {
      total: 0,
      periodAvg: 0,
      peakPeriod: null,
      trendPct: null,
      trendLabel:
        granularity === "monthly"
          ? "latest month vs prior month"
          : granularity === "weekly"
            ? "latest week vs prior week"
            : "last 7d vs prior 7d",
      activeDays: 0,
      dayCount: 0,
      periodCount: 0,
    };
  }

  const total = Math.round(points.reduce((acc, p) => acc + p.value, 0) * 100) / 100;
  const periodAvg = Math.round((total / points.length) * 10) / 10;
  const peakPeriod = points.reduce<AggregatedInsightPoint | null>(
    (best, p) => (!best || p.value >= best.value ? p : best),
    null
  );

  let trendPct: number | null = dailyKpis.trendPct;
  let trendLabel = "last 7d vs prior 7d";

  if (granularity === "weekly" || granularity === "monthly") {
    trendLabel =
      granularity === "monthly"
        ? "latest month vs prior month"
        : "latest week vs prior week";
    trendPct = null;
    if (points.length >= 2) {
      const latest = points[points.length - 1].value;
      const prior = points[points.length - 2].value;
      if (prior > 0) {
        trendPct = Math.round(((latest - prior) / prior) * 1000) / 10;
      }
    }
  }

  return {
    total,
    periodAvg,
    peakPeriod,
    trendPct,
    trendLabel,
    activeDays: dailyKpis.activeDays,
    dayCount: dailyKpis.dayCount,
    periodCount: points.length,
  };
}

export function serializeAggregatedInsightsCsv(
  points: AggregatedInsightPoint[],
  rawDailyRows: PageInsightRow[],
  granularity: InsightGranularity
): string {
  if (granularity === "daily") {
    return serializeCleanInsightsCsv(rawDailyRows);
  }
  const header = "Period,Start Date,End Date,Metric,Value,Days,Source File";
  const lines = points.map((p) =>
    [
      escapeCsvCell(p.label),
      escapeCsvCell(p.dateStart),
      escapeCsvCell(p.dateEnd),
      escapeCsvCell(p.metric),
      escapeCsvCell(p.value),
      escapeCsvCell(p.dayCount),
      escapeCsvCell(p.sourceFile || ""),
    ].join(",")
  );
  return [header, ...lines].join("\n") + "\n";
}

export function computeInsightKpis(rows: PageInsightRow[]): InsightKpis {
  if (rows.length === 0) {
    return {
      total: 0,
      dailyAvg: 0,
      peakDay: null,
      trendPct: null,
      activeDays: 0,
      dayCount: 0,
    };
  }

  const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const total = sorted.reduce((acc, r) => acc + r.value, 0);
  const dailyAvg = Math.round((total / sorted.length) * 10) / 10;
  const activeDays = sorted.filter((r) => r.value > 0).length;
  const peakDay = sorted.reduce<PageInsightRow | null>(
    (best, row) => (!best || row.value >= best.value ? row : best),
    null
  );

  let trendPct: number | null = null;
  if (sorted.length >= 14) {
    const recent7 = sorted.slice(-7).reduce((acc, r) => acc + r.value, 0);
    const prev7 = sorted.slice(-14, -7).reduce((acc, r) => acc + r.value, 0);
    if (prev7 > 0) {
      trendPct = Math.round(((recent7 - prev7) / prev7) * 1000) / 10;
    }
  }

  return {
    total,
    dailyAvg,
    peakDay,
    trendPct,
    activeDays,
    dayCount: sorted.length,
  };
}

export function formatCompactNumber(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.round(value * 10) / 10);
}

export function formatShortDateLabel(isoDate: string): string {
  const ms = Date.parse(`${isoDate}T00:00:00Z`);
  if (!Number.isFinite(ms)) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(ms));
}
