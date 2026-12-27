import type {
  AggregatedInsightPoint,
  ContentPostInsight,
  ContentPostType,
  InsightCustomDateRange,
  InsightGranularity,
  InsightRangePreset,
  PageInsightRow,
  ParsedMetaCsvResult,
} from "@/types";

export const PREFERRED_METRIC_ORDER = [
  "views",
  "impressions",
  "viewers",
  "interactions",
  "net follows",
  "reactions",
  "comments",
  "shares",
  "saves",
  "seconds viewed",
] as const;

const CONTENT_METRIC_FIELDS: { key: keyof ContentPostInsight; label: string; isFloat?: boolean }[] = [
  { key: "views", label: "Views" },
  { key: "impressions", label: "Impressions" },
  { key: "viewers", label: "Viewers" },
  { key: "interactions", label: "Interactions" },
  { key: "netFollows", label: "Net follows" },
  { key: "reactions", label: "Reactions" },
  { key: "comments", label: "Comments" },
  { key: "shares", label: "Shares" },
  { key: "saves", label: "Saves" },
  { key: "secondsViewed", label: "Seconds viewed", isFloat: true },
];

export interface ContentSummaryKpis {
  postCount: number;
  reelCount: number;
  photoCount: number;
  otherCount: number;
  totalViews: number;
  totalImpressions: number;
  totalViewers: number;
  totalInteractions: number;
  totalReactions: number;
  totalComments: number;
  totalShares: number;
  totalSaves: number;
  totalNetFollows: number;
  totalSecondsViewed: number;
  totalWatchHours: number;
  avgViewsPerPost: number;
  viewsPerViewer: number;
  engagementRatePct: number;
  followsPer1kViewers: number;
  avgSecondsPerReelView: number;
  avgSecondsPerReelViewer: number;
  avgReelCompletionPct: number | null;
  peakPost: ContentPostInsight | null;
  topFollowPost: ContentPostInsight | null;
  viralPostCount: number;
}

export type PublishHourTimezone = "pht" | "meta_pt";

export interface PublishHourStat {
  hour: number;
  label: string;
  metaPtLabel: string;
  postCount: number;
  totalViews: number;
  avgViews: number;
  medianViews: number;
  netFollows: number;
  engagementRatePct: number;
}

export interface DistributionBucket {
  id: "viral" | "above" | "below" | "unrated";
  label: string;
  rangeLabel: string;
  count: number;
  totalViews: number;
  avgViews: number;
  color: string;
}

export interface PostTypeSummary {
  type: ContentPostType;
  count: number;
  totalViews: number;
  avgViews: number;
  totalInteractions: number;
  totalNetFollows: number;
}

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

function parseCsvRecords(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < text.length && text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      if (row.some((c) => c.length > 0)) {
        records.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((c) => c.length > 0)) {
    records.push(row);
  }
  return records;
}

function normalizePublishDateTime(raw: string): { publishDate: string; publishTime: string } | null {
  const s = raw.trim();
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})(?:[T\s]+(\d{1,2}:\d{2}))?/);
  if (iso) {
    const hhmm = (iso[2] || "00:00").padStart(5, "0");
    return { publishDate: iso[1], publishTime: `${iso[1]} ${hhmm}` };
  }
  const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}:\d{2}))?/);
  if (slash) {
    const mm = slash[1].padStart(2, "0");
    const dd = slash[2].padStart(2, "0");
    const yyyy = slash[3];
    const [hhRaw = "00", miRaw = "00"] = (slash[4] || "00:00").split(":");
    const publishDate = `${yyyy}-${mm}-${dd}`;
    return {
      publishDate,
      publishTime: `${publishDate} ${hhRaw.padStart(2, "0")}:${miRaw.padStart(2, "0")}`,
    };
  }
  return null;
}

function normalizePostType(raw: string): ContentPostType {
  const low = raw.trim().toLowerCase();
  if (low.includes("reel")) return "Reel";
  if (low.includes("photo") || low.includes("image")) return "Photo";
  if (low.includes("video")) return "Video";
  if (low.includes("text") || low.includes("status")) return "Text";
  return "Other";
}

function cleanPostTitle(raw: string, postType: ContentPostType): string {
  const cleaned = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!cleaned) return `(Untitled ${postType})`;
  const firstLine = cleaned
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  return (firstLine || cleaned).slice(0, 220);
}

export function parseDistributionMultiplier(raw: string): number | null {
  const s = (raw || "").trim().toLowerCase();
  if (!s || s === "--" || s === "-" || s === "n/a") return null;
  const cleaned = s.replace(/x$/i, "").replace(/,/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

function parseMetaContentSummaryCsv(
  records: string[][],
  sourceFile: string,
  nowMs: number
): ParsedMetaCsvResult {
  const header = records[0].map((h) => h.trim().toLowerCase());
  const colIdx = new Map<string, number>();
  header.forEach((h, i) => colIdx.set(h, i));
  const cell = (row: string[], name: string): string => {
    const idx = colIdx.get(name);
    return idx !== undefined && idx < row.length ? row[idx].trim() : "";
  };

  const postsById = new Map<string, ContentPostInsight>();
  let skippedRows = 0;

  for (let i = 1; i < records.length; i++) {
    const cols = records[i];
    const postId = cell(cols, "post id");
    const pub = normalizePublishDateTime(cell(cols, "publish time"));
    if (!postId || !pub) {
      skippedRows++;
      continue;
    }
    const postType = normalizePostType(cell(cols, "post type"));
    const avgSecRaw = cell(cols, "average seconds viewed");
    const secViewedRaw = cell(cols, "seconds viewed");
    const avgSecParsed = avgSecRaw ? parseNumericCell(avgSecRaw) : null;
    const secViewedParsed = secViewedRaw ? parseNumericCell(secViewedRaw) : null;

    postsById.set(postId, {
      postId,
      pageId: cell(cols, "page id"),
      pageName: cell(cols, "page name"),
      title: cleanPostTitle(cell(cols, "title"), postType),
      durationSec: parseNumericCell(cell(cols, "duration (sec)")) ?? 0,
      publishTime: pub.publishTime,
      publishDate: pub.publishDate,
      permalink: cell(cols, "permalink"),
      postType,
      avgSecondsViewed: avgSecParsed !== null ? Math.round(avgSecParsed * 1000) / 1000 : null,
      secondsViewed: secViewedParsed !== null ? Math.round(secViewedParsed * 100) / 100 : null,
      comments: parseNumericCell(cell(cols, "comments")) ?? 0,
      distribution: cell(cols, "distribution") || "--",
      impressions: parseNumericCell(cell(cols, "impressions")) ?? 0,
      interactions: parseNumericCell(cell(cols, "interactions")) ?? 0,
      netFollows: parseNumericCell(cell(cols, "net follows")) ?? 0,
      reactions: parseNumericCell(cell(cols, "reactions")) ?? 0,
      saves: parseNumericCell(cell(cols, "saves")) ?? 0,
      shares: parseNumericCell(cell(cols, "shares")) ?? 0,
      viewers: parseNumericCell(cell(cols, "viewers")) ?? 0,
      views: parseNumericCell(cell(cols, "views")) ?? 0,
      sourceFile,
      uploadedAtMs: nowMs,
      updatedAtMs: nowMs,
    });
  }

  const contentPosts = Array.from(postsById.values()).sort((a, b) => {
    if (a.publishTime !== b.publishTime) return a.publishTime < b.publishTime ? 1 : -1;
    return b.postId.localeCompare(a.postId);
  });

  if (contentPosts.length === 0) {
    throw new Error(`No valid content rows found in "${sourceFile}".`);
  }

  // Aggregate by publishDate into all 10 chartable metrics
  const byDate = new Map<string, Record<string, number>>();
  for (const post of contentPosts) {
    let bucket = byDate.get(post.publishDate);
    if (!bucket) {
      bucket = {};
      for (const f of CONTENT_METRIC_FIELDS) bucket[f.label] = 0;
      byDate.set(post.publishDate, bucket);
    }
    for (const f of CONTENT_METRIC_FIELDS) {
      const val = post[f.key];
      if (typeof val === "number" && Number.isFinite(val)) {
        bucket[f.label] += val;
      }
    }
  }

  const dates = Array.from(byDate.keys()).sort();
  const rows: PageInsightRow[] = [];
  for (const date of dates) {
    const bucket = byDate.get(date)!;
    for (const f of CONTENT_METRIC_FIELDS) {
      const rawSum = bucket[f.label] ?? 0;
      const value = f.isFloat ? Math.round(rawSum * 100) / 100 : Math.round(rawSum);
      rows.push({
        id: `${date}::${f.label.toLowerCase()}`,
        date,
        metric: f.label,
        value,
        sourceFile,
        uploadedAtMs: nowMs,
        updatedAtMs: nowMs,
      });
    }
  }

  const viewsRows = rows.filter((r) => r.metric === "Views");
  const totalValue = viewsRows.reduce((sum, r) => sum + r.value, 0);
  const peakRow = viewsRows.reduce<PageInsightRow | null>(
    (best, row) => (!best || row.value >= best.value ? row : best),
    null
  );
  const reelCount = contentPosts.filter((p) => p.postType === "Reel").length;
  const photoCount = contentPosts.filter((p) => p.postType === "Photo").length;
  const warnings: string[] = [];
  if (skippedRows > 0) {
    warnings.push(`Skipped ${skippedRows} non-data row${skippedRows === 1 ? "" : "s"}.`);
  }

  return {
    format: "content_summary",
    metric: "Views",
    rows,
    contentPosts,
    reportLabel: `Content Publish-Time Summary (${dates[0]} to ${dates[dates.length - 1]} · Lifetime · ${contentPosts.length} posts: ${reelCount} Reels, ${photoCount} Photos)`,
    cleanCsvUtf8: serializeCleanInsightsCsv(rows),
    dateStart: dates[0],
    dateEnd: dates[dates.length - 1],
    totalValue,
    peakRow,
    warnings,
  };
}

/**
 * Parse a Meta Business Suite CSV — supports BOTH:
 *   1. Daily metric exports (e.g. `Views.csv`, `Reach.csv`, or clean `Date,Metric,Value` CSVs)
 *   2. Content Publish-Time Lifetime Summary exports (`Post ID, Publish time, Post type, Views, ...`)
 */
export function parseMetaInsightsCsv(
  rawText: string,
  sourceFile: string,
  nowMs: number = Date.now()
): ParsedMetaCsvResult {
  let cleanedText = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!cleanedText.trim()) {
    throw new Error(`CSV file "${sourceFile}" is empty.`);
  }

  let delimiter = ",";
  const firstNl = cleanedText.indexOf("\n");
  const firstLine = (firstNl >= 0 ? cleanedText.slice(0, firstNl) : cleanedText).trim();
  if (/^sep=./i.test(firstLine)) {
    const sepChar = firstLine.slice(4).trim();
    if (sepChar) delimiter = sepChar[0];
    cleanedText = firstNl >= 0 ? cleanedText.slice(firstNl + 1) : "";
  }

  const parsedLines = parseCsvRecords(cleanedText, delimiter);
  if (parsedLines.length < 2) {
    throw new Error(`CSV file "${sourceFile}" does not contain enough rows.`);
  }

  // Detect Meta Business Suite Content Summary format
  const headLower = parsedLines[0].map((h) => h.trim().toLowerCase());
  if (
    headLower.includes("post id") &&
    headLower.includes("publish time") &&
    headLower.includes("views")
  ) {
    return parseMetaContentSummaryCsv(parsedLines, sourceFile, nowMs);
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
      `No valid daily rows found in "${sourceFile}". Expected Meta CSV columns ("Date","Primary"), ("Date","Metric","Value"), or Meta Content Summary columns.`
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
    format: "daily_metric",
    metric: primaryMetric,
    rows,
    contentPosts: [],
    reportLabel: `Daily ${primaryMetric} (${rows[0].date} to ${rows[rows.length - 1].date})`,
    cleanCsvUtf8: serializeCleanInsightsCsv(rows),
    dateStart: rows[0].date,
    dateEnd: rows[rows.length - 1].date,
    totalValue,
    peakRow,
    warnings,
  };
}

export function mergeContentPosts(
  existing: ContentPostInsight[],
  incoming: ContentPostInsight[]
): { merged: ContentPostInsight[]; inserted: number; updated: number } {
  const map = new Map<string, ContentPostInsight>();
  for (const post of existing) {
    if (!post?.postId) continue;
    map.set(post.postId, { ...post });
  }
  let inserted = 0;
  let updated = 0;
  for (const post of incoming) {
    if (!post?.postId) continue;
    const prev = map.get(post.postId);
    if (prev) {
      map.set(post.postId, {
        ...prev,
        ...post,
        driveFileUrl: post.driveFileUrl || prev.driveFileUrl,
        uploadedAtMs: prev.uploadedAtMs || post.uploadedAtMs,
        updatedAtMs: Math.max(prev.updatedAtMs || 0, post.updatedAtMs || Date.now()),
      });
      updated++;
    } else {
      map.set(post.postId, { ...post });
      inserted++;
    }
  }
  const merged = Array.from(map.values()).sort((a, b) => {
    if (a.publishTime !== b.publishTime) return a.publishTime < b.publishTime ? 1 : -1;
    return b.postId.localeCompare(a.postId);
  });
  return { merged, inserted, updated };
}

export function serializeContentPostsCsv(posts: ContentPostInsight[]): string {
  const header =
    "Publish Time,Post Type,Title,Duration (sec),Views,Impressions,Viewers,Interactions,Reactions,Comments,Shares,Saves,Net Follows,Avg Seconds Viewed,Seconds Viewed,Distribution,Permalink";
  const lines = posts.map((p) =>
    [
      escapeCsvCell(p.publishTime),
      escapeCsvCell(p.postType),
      escapeCsvCell(p.title),
      escapeCsvCell(p.durationSec),
      escapeCsvCell(p.views),
      escapeCsvCell(p.impressions),
      escapeCsvCell(p.viewers),
      escapeCsvCell(p.interactions),
      escapeCsvCell(p.reactions),
      escapeCsvCell(p.comments),
      escapeCsvCell(p.shares),
      escapeCsvCell(p.saves),
      escapeCsvCell(p.netFollows),
      escapeCsvCell(p.avgSecondsViewed ?? ""),
      escapeCsvCell(p.secondsViewed ?? ""),
      escapeCsvCell(p.distribution),
      escapeCsvCell(p.permalink),
    ].join(",")
  );
  return [header, ...lines].join("\n") + "\n";
}

export function computeContentSummaryKpis(posts: ContentPostInsight[]): ContentSummaryKpis {
  if (posts.length === 0) {
    return {
      postCount: 0,
      reelCount: 0,
      photoCount: 0,
      otherCount: 0,
      totalViews: 0,
      totalImpressions: 0,
      totalViewers: 0,
      totalInteractions: 0,
      totalReactions: 0,
      totalComments: 0,
      totalShares: 0,
      totalSaves: 0,
      totalNetFollows: 0,
      totalSecondsViewed: 0,
      totalWatchHours: 0,
      avgViewsPerPost: 0,
      viewsPerViewer: 0,
      engagementRatePct: 0,
      followsPer1kViewers: 0,
      avgSecondsPerReelView: 0,
      avgSecondsPerReelViewer: 0,
      avgReelCompletionPct: null,
      peakPost: null,
      topFollowPost: null,
      viralPostCount: 0,
    };
  }

  let reelCount = 0;
  let photoCount = 0;
  let otherCount = 0;
  let totalViews = 0;
  let totalImpressions = 0;
  let totalViewers = 0;
  let totalInteractions = 0;
  let totalReactions = 0;
  let totalComments = 0;
  let totalShares = 0;
  let totalSaves = 0;
  let totalNetFollows = 0;
  let totalSecondsViewed = 0;
  let reelViews = 0;
  let reelViewers = 0;
  let completionSum = 0;
  let completionCount = 0;
  let viralPostCount = 0;
  let peakPost: ContentPostInsight | null = null;
  let topFollowPost: ContentPostInsight | null = null;

  for (const p of posts) {
    totalViews += p.views;
    totalImpressions += p.impressions;
    totalViewers += p.viewers;
    totalInteractions += p.interactions;
    totalReactions += p.reactions;
    totalComments += p.comments;
    totalShares += p.shares;
    totalSaves += p.saves;
    totalNetFollows += p.netFollows;
    if (p.secondsViewed !== null) totalSecondsViewed += p.secondsViewed;

    if (p.postType === "Reel") {
      reelCount++;
      reelViews += p.views;
      reelViewers += p.viewers;
      if (p.avgSecondsViewed !== null && p.durationSec > 0) {
        completionSum += Math.min(200, (p.avgSecondsViewed / p.durationSec) * 100);
        completionCount++;
      }
    } else if (p.postType === "Photo") {
      photoCount++;
    } else {
      otherCount++;
    }

    const mult = parseDistributionMultiplier(p.distribution);
    if (mult !== null && mult >= 3) viralPostCount++;

    if (!peakPost || p.views > peakPost.views) peakPost = p;
    if (!topFollowPost || p.netFollows > topFollowPost.netFollows) topFollowPost = p;
  }

  return {
    postCount: posts.length,
    reelCount,
    photoCount,
    otherCount,
    totalViews: Math.round(totalViews),
    totalImpressions: Math.round(totalImpressions),
    totalViewers: Math.round(totalViewers),
    totalInteractions: Math.round(totalInteractions),
    totalReactions: Math.round(totalReactions),
    totalComments: Math.round(totalComments),
    totalShares: Math.round(totalShares),
    totalSaves: Math.round(totalSaves),
    totalNetFollows: Math.round(totalNetFollows),
    totalSecondsViewed: Math.round(totalSecondsViewed * 100) / 100,
    totalWatchHours: Math.round((totalSecondsViewed / 3600) * 10) / 10,
    avgViewsPerPost: Math.round(totalViews / posts.length),
    viewsPerViewer: totalViewers > 0 ? Math.round((totalViews / totalViewers) * 100) / 100 : 0,
    engagementRatePct:
      totalViews > 0 ? Math.round((totalInteractions / totalViews) * 10000) / 100 : 0,
    followsPer1kViewers:
      totalViewers > 0 ? Math.round(((totalNetFollows / totalViewers) * 1000) * 100) / 100 : 0,
    avgSecondsPerReelView:
      reelViews > 0 ? Math.round((totalSecondsViewed / reelViews) * 10) / 10 : 0,
    avgSecondsPerReelViewer:
      reelViewers > 0 ? Math.round((totalSecondsViewed / reelViewers) * 10) / 10 : 0,
    avgReelCompletionPct:
      completionCount > 0 ? Math.round((completionSum / completionCount) * 10) / 10 : null,
    peakPost,
    topFollowPost,
    viralPostCount,
  };
}

export function formatHour12h(hour: number): string {
  const h = ((Math.round(hour) % 24) + 24) % 24;
  if (h === 0) return "12:00 AM";
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return "12:00 PM";
  return `${h - 12}:00 PM`;
}

function getTimeZoneOffsetMinutes(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(utcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - utcMs) / 60_000);
}

/**
 * Convert a Meta Business Suite wall-clock publish timestamp (`YYYY-MM-DD HH:MM`,
 * exported in America/Los_Angeles — PST UTC-8 in winter, PDT UTC-7 in summer)
 * into exact Philippine Time (`Asia/Manila`, UTC+8, no DST).
 */
export function convertMetaPtToPht(publishTime: string): {
  date: string;
  time: string;
  hour: number;
  label12h: string;
  ptHour: number;
  ptOffsetLabel: string;
} | null {
  const m = publishTime.trim().match(/^(\d{4})-(\d{2})-(\d{2})[\sT]+(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const [, yyyy, mm, dd, hh, mi] = m;
  const ptHour = Number(hh);
  const naiveUtcMs = Date.UTC(Number(yyyy), Number(mm) - 1, Number(dd), ptHour, Number(mi), 0);
  const laOffsetMin = getTimeZoneOffsetMinutes(naiveUtcMs, "America/Los_Angeles");
  const trueUtcMs = naiveUtcMs - laOffsetMin * 60_000;
  // Refine once across DST transitions
  const laOffsetRefined = getTimeZoneOffsetMinutes(trueUtcMs, "America/Los_Angeles");
  const finalUtcMs = naiveUtcMs - laOffsetRefined * 60_000;
  const phtParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(finalUtcMs));
  const get = (type: string) => phtParts.find((p) => p.type === type)?.value ?? "00";
  const phtDate = `${get("year")}-${get("month")}-${get("day")}`;
  const phtHour = Number(get("hour"));
  const phtTime = `${phtDate} ${get("hour")}:${get("minute")}`;
  const ptOffsetLabel = laOffsetRefined === -420 ? "PDT (UTC-7)" : "PST (UTC-8)";
  return {
    date: phtDate,
    time: phtTime,
    hour: phtHour,
    label12h: formatHour12h(phtHour),
    ptHour,
    ptOffsetLabel,
  };
}

function computeMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return Math.round(sorted[mid]);
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function computePublishHourStats(
  posts: ContentPostInsight[],
  timezone: PublishHourTimezone = "pht"
): PublishHourStat[] {
  const buckets = new Map<
    number,
    { viewsList: number[]; views: number; interactions: number; follows: number; ptHours: Set<string> }
  >();
  for (const p of posts) {
    let hour: number | null = null;
    let ptLabel = "";

    const converted = convertMetaPtToPht(p.publishTime);
    if (converted) {
      hour = timezone === "pht" ? converted.hour : converted.ptHour;
      ptLabel = `${String(converted.ptHour).padStart(2, "0")}:00 PT`;
    } else {
      const m = p.publishTime.match(/\s(\d{1,2}):\d{2}/);
      if (m) {
        hour = Number(m[1]);
        ptLabel = `${String(hour).padStart(2, "0")}:00 PT`;
      }
    }

    if (hour === null || !Number.isInteger(hour) || hour < 0 || hour > 23) continue;
    const b = buckets.get(hour) || {
      viewsList: [],
      views: 0,
      interactions: 0,
      follows: 0,
      ptHours: new Set<string>(),
    };
    b.viewsList.push(p.views);
    b.views += p.views;
    b.interactions += p.interactions;
    b.follows += p.netFollows;
    if (ptLabel) b.ptHours.add(ptLabel);
    buckets.set(hour, b);
  }
  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([hour, b]) => ({
      hour,
      label: timezone === "pht" ? formatHour12h(hour) : `${String(hour).padStart(2, "0")}:00 PT`,
      metaPtLabel: Array.from(b.ptHours).sort().join(" / "),
      postCount: b.viewsList.length,
      totalViews: Math.round(b.views),
      avgViews: Math.round(b.views / b.viewsList.length),
      medianViews: computeMedian(b.viewsList),
      netFollows: Math.round(b.follows),
      engagementRatePct:
        b.views > 0 ? Math.round((b.interactions / b.views) * 10000) / 100 : 0,
    }));
}

export function computeDistributionBuckets(posts: ContentPostInsight[]): DistributionBucket[] {
  const defs: Record<DistributionBucket["id"], Omit<DistributionBucket, "count" | "totalViews" | "avgViews">> = {
    viral: { id: "viral", label: "Breakout / Viral", rangeLabel: "≥ +3x", color: "#16A34A" },
    above: { id: "above", label: "Above Baseline", rangeLabel: "+0.1x to +2.9x", color: "#2563EB" },
    below: { id: "below", label: "Below Baseline", rangeLabel: "< 0x", color: "#D97706" },
    unrated: { id: "unrated", label: "Unrated / Photo", rangeLabel: "--", color: "#9CA3AF" },
  };
  const sums: Record<DistributionBucket["id"], { count: number; views: number }> = {
    viral: { count: 0, views: 0 },
    above: { count: 0, views: 0 },
    below: { count: 0, views: 0 },
    unrated: { count: 0, views: 0 },
  };
  for (const p of posts) {
    const mult = parseDistributionMultiplier(p.distribution);
    const id: DistributionBucket["id"] =
      mult === null ? "unrated" : mult >= 3 ? "viral" : mult >= 0 ? "above" : "below";
    sums[id].count += 1;
    sums[id].views += p.views;
  }
  return (["viral", "above", "below", "unrated"] as const).map((id) => ({
    ...defs[id],
    count: sums[id].count,
    totalViews: Math.round(sums[id].views),
    avgViews: sums[id].count > 0 ? Math.round(sums[id].views / sums[id].count) : 0,
  }));
}

export function computePostTypeBreakdown(posts: ContentPostInsight[]): PostTypeSummary[] {
  const map = new Map<
    ContentPostType,
    { count: number; views: number; interactions: number; follows: number }
  >();
  for (const p of posts) {
    const prev = map.get(p.postType) || { count: 0, views: 0, interactions: 0, follows: 0 };
    prev.count += 1;
    prev.views += p.views;
    prev.interactions += p.interactions;
    prev.follows += p.netFollows;
    map.set(p.postType, prev);
  }
  return Array.from(map.entries())
    .map(([type, s]) => ({
      type,
      count: s.count,
      totalViews: Math.round(s.views),
      avgViews: s.count > 0 ? Math.round(s.views / s.count) : 0,
      totalInteractions: Math.round(s.interactions),
      totalNetFollows: Math.round(s.follows),
    }))
    .sort((a, b) => b.totalViews - a.totalViews);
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
    const ai = PREFERRED_METRIC_ORDER.indexOf(a.toLowerCase() as (typeof PREFERRED_METRIC_ORDER)[number]);
    const bi = PREFERRED_METRIC_ORDER.indexOf(b.toLowerCase() as (typeof PREFERRED_METRIC_ORDER)[number]);
    if (ai >= 0 && bi >= 0) return ai - bi;
    if (ai >= 0) return -1;
    if (bi >= 0) return 1;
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
