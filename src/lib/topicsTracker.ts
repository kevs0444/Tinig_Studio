import {
  SEEDED_TOPICS,
  TOPIC_SERIES_LIST,
  TOPIC_STATUS_OPTIONS,
  type StudioTopicItem,
  type TopicProductionStatus,
  type TopicSeriesCategory,
} from "../data/topicsData";

export const TOPICS_STORAGE_KEY = "tinig_studio_topics_v1";

export type TopicBackupFilter = "all" | "backed_up" | "not_backed_up";
export type TopicStatusFilter =
  | "all"
  | "pending_approval"
  | "scheduled"
  | "approved"
  | "voiced_only";
export type TopicSortOrder = "latest" | "oldest";

export interface StoredTopicsEnvelope {
  version: 1;
  topics: StudioTopicItem[];
  deletedSeedIds: string[];
}

export interface TopicStats {
  total: number;
  backedUp: number;
  pendingBackup: number;
  backupPercent: number;
  scheduledCount: number;
  pendingApprovalCount: number;
}

const VALID_SERIES = new Set<TopicSeriesCategory>(TOPIC_SERIES_LIST);
const VALID_STATUS = new Set<TopicProductionStatus>(
  TOPIC_STATUS_OPTIONS.map((opt) => opt.value)
);

const STATUS_PROGRESS_RANK: Record<TopicProductionStatus, number> = {
  idea: 0,
  scripted: 1,
  voiced: 2,
  rendered: 3,
  approved: 4,
  scheduled: 5,
  published: 6,
};

/**
 * Validates and normalizes an external Drive folder URL so only http(s) URLs are stored.
 */
export function normalizeDriveUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function createDefaultTopicsEnvelope(
  seeded: StudioTopicItem[] = SEEDED_TOPICS
): StoredTopicsEnvelope {
  return {
    version: 1,
    topics: seeded.map((item) => ({ ...item })),
    deletedSeedIds: [],
  };
}

const LEGACY_RENUMBERED_SLUGS = new Set<string>([
  "ep044_bakit_sinasabi_ang_tabi_tabi_po",
  "ep045-ang-nanay-na-laging-nagsasabing-busog-na-siya",
  "ep046-bakit-parang-mas-mabilis-ang-oras-habang-tumatanda-tayo",
  "ep047-bakit-hindi-dapat-nakaharap-sa-pinto-ang-salamin",
  "ep048-bakit-bawal-sumipol-sa-gabi",
  "ep049-bakit-naglalagay-ng-pera-sa-bulsa-pagsapit-ng-new-year",
  "ep050-bakit-nagsusuot-ng-polka-dots-sa-bagong-taon",
  "ep051-bakit-tumatalon-ang-mga-bata-pagsapit-ng-alas-dose",
  "ep053-bakit-may-kumakain-ng-12-ubas-sa-pagsapit-ng-new-year",
  "ep054-bakit-may-naglalakad-na-may-dalang-maleta-tuwing-new-year",
  "ep055-bakit-naghahanda-ng-malagkit-na-pagkain-tuwing-bagong-taon",
  "ep056-bakit-naglilinis-ang-mga-pilipino-bago-mag-new-year",
  "ep057-bakit-sabay-sabay-tayong-nagbibilang-bago-maghatinggabi",
  "ep058-ang-kumpletong-pamilya-sa-bagong-taon",
  "ep059-bakit-gumagawa-tayo-ng-new-years-resolution-pero-hindi-natutupad",
  "ep060-ang-taong-tahimik-lang-tuwing-bagong-taon",
  "ep061-bakit-bilog-ang-mga-bintana-ng-eroplano",
  "ep062-ang-lola-na-laging-naghihintay-ng-mga-apo",
  "ep063-ang-tsunami-sa-moro-gulf",
  "ep064-ang-tatay-na-laging-nagpapanggap-na-hindi-pagod",
  "ep065-bakit-nakaangat-sa-lupa-ang-mga-bahay-kubo",
]);

function sanitizeTopicItem(
  raw: unknown,
  seededById: Map<string, StudioTopicItem>
): StudioTopicItem | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<StudioTopicItem>;
  const id = typeof candidate.id === "string" ? candidate.id.trim() : "";
  const title = typeof candidate.title === "string" ? candidate.title.trim() : "";
  if (!id || !title) return null;

  const fallback = seededById.get(id);
  const series: TopicSeriesCategory =
    candidate.series && VALID_SERIES.has(candidate.series)
      ? candidate.series
      : fallback?.series ?? "Kultura ng Pilipinas";
  const status: TopicProductionStatus =
    candidate.status && VALID_STATUS.has(candidate.status)
      ? candidate.status
      : fallback?.status ?? "idea";

  const rawHashtags = Array.isArray(candidate.fbHashtags)
    ? candidate.fbHashtags.filter((h): h is string => typeof h === "string" && h.trim().length > 0)
    : fallback?.fbHashtags ?? [];

  return {
    id,
    title,
    series,
    durationLabel:
      typeof candidate.durationLabel === "string"
        ? candidate.durationLabel.trim()
        : fallback?.durationLabel ?? "",
    voiceFile:
      typeof candidate.voiceFile === "string"
        ? candidate.voiceFile.trim()
        : fallback?.voiceFile ?? "",
    status,
    gdriveBackedUp:
      typeof candidate.gdriveBackedUp === "boolean"
        ? candidate.gdriveBackedUp
        : fallback?.gdriveBackedUp ?? false,
    gdriveUrl:
      typeof candidate.gdriveUrl === "string"
        ? normalizeDriveUrl(candidate.gdriveUrl)
        : fallback?.gdriveUrl ?? "",
    fbStatus:
      typeof candidate.fbStatus === "string"
        ? candidate.fbStatus.trim()
        : fallback?.fbStatus ?? "",
    fbVideoId:
      typeof candidate.fbVideoId === "string"
        ? candidate.fbVideoId.trim()
        : fallback?.fbVideoId ?? "",
    fbScheduledAtMs:
      typeof candidate.fbScheduledAtMs === "number" &&
      Number.isFinite(candidate.fbScheduledAtMs) &&
      candidate.fbScheduledAtMs > 0
        ? candidate.fbScheduledAtMs
        : fallback?.fbScheduledAtMs ?? 0,
    fbScheduledLabel:
      typeof candidate.fbScheduledLabel === "string"
        ? candidate.fbScheduledLabel.trim()
        : fallback?.fbScheduledLabel ?? "",
    fbCaption:
      typeof candidate.fbCaption === "string"
        ? candidate.fbCaption.trim()
        : fallback?.fbCaption ?? "",
    fbDescription:
      typeof candidate.fbDescription === "string"
        ? candidate.fbDescription.trim()
        : fallback?.fbDescription ?? "",
    fbHashtags: rawHashtags,
    qaOverall:
      typeof candidate.qaOverall === "number" && Number.isFinite(candidate.qaOverall)
        ? candidate.qaOverall
        : fallback?.qaOverall ?? null,
    qaHook:
      typeof candidate.qaHook === "number" && Number.isFinite(candidate.qaHook)
        ? candidate.qaHook
        : fallback?.qaHook ?? null,
    notes:
      typeof candidate.notes === "string"
        ? candidate.notes.trim()
        : fallback?.notes ?? "",
    isSeeded: Boolean(fallback ?? candidate.isSeeded),
    createdAtMs:
      typeof candidate.createdAtMs === "number" &&
      Number.isFinite(candidate.createdAtMs) &&
      candidate.createdAtMs > 0
        ? candidate.createdAtMs
        : fallback?.createdAtMs ??
          (typeof candidate.updatedAtMs === "number" &&
          Number.isFinite(candidate.updatedAtMs) &&
          candidate.updatedAtMs > 0
            ? candidate.updatedAtMs
            : 0),
    updatedAtMs:
      typeof candidate.updatedAtMs === "number" &&
      Number.isFinite(candidate.updatedAtMs)
        ? candidate.updatedAtMs
        : 0,
  };
}

/**
 * Restores stored topics safely while merging any newly added seeded episodes
 * that were neither already stored nor explicitly deleted by the user.
 */
export function normalizeStoredTopicsEnvelope(
  raw: unknown,
  seeded: StudioTopicItem[] = SEEDED_TOPICS
): StoredTopicsEnvelope {
  if (!raw || typeof raw !== "object") {
    return createDefaultTopicsEnvelope(seeded);
  }

  const parsed = raw as Partial<StoredTopicsEnvelope>;
  if (!Array.isArray(parsed.topics)) {
    return createDefaultTopicsEnvelope(seeded);
  }

  const seededById = new Map<string, StudioTopicItem>(
    seeded.map((item) => [item.id, item])
  );

  const deletedSet = new Set<string>(
    Array.isArray(parsed.deletedSeedIds)
      ? parsed.deletedSeedIds.filter(
          (id): id is string => typeof id === "string" && id.trim().length > 0
        )
      : []
  );

  const claimedVoiceFiles = new Set<string>(
    seeded
      .filter((item) => !item.id.startsWith("voice-") && item.voiceFile.trim().length > 0)
      .map((item) => item.voiceFile.trim().toLowerCase())
  );

  const topics: StudioTopicItem[] = [];
  const seenIds = new Set<string>();

  for (const entry of parsed.topics) {
    const clean = sanitizeTopicItem(entry, seededById);
    if (!clean || seenIds.has(clean.id)) continue;
    // Prune standalone unrendered voice-* rows & legacy pre-renumber ep044..ep065 IDs
    if (
      (clean.id.startsWith("voice-") || LEGACY_RENUMBERED_SLUGS.has(clean.id)) &&
      !seededById.has(clean.id)
    ) {
      continue;
    }
    seenIds.add(clean.id);
    const seed = seededById.get(clean.id);
    // If a pipeline-synced seed has verified Drive/FB metadata that the cached browser copy is missing,
    // backfill those pipeline-owned fields while preserving the user's manual status/edits.
    if (seed) {
      const needsDriveBackfill =
        seed.gdriveBackedUp &&
        Boolean(seed.gdriveUrl) &&
        (!clean.gdriveBackedUp || !clean.gdriveUrl);
      const hasStalePendingNote = /pending gdrive upload|pending drive backup|in progress locally/i.test(clean.notes);
      const hasLegacyPrefixedTitle =
        /^(?:SYSTEM SHAPERS\s*[—-]\s*)?Episode\s+\d+\s*[:—-]/i.test(clean.title) ||
        clean.title === clean.id;
      const needsDurationBackfill = !clean.durationLabel && Boolean(seed.durationLabel);
      const seedAdvancedStatus =
        STATUS_PROGRESS_RANK[seed.status] > STATUS_PROGRESS_RANK[clean.status];
      const isUntouchedSeed = seed.updatedAtMs > clean.updatedAtMs && clean.updatedAtMs === 0;

      if (
        isUntouchedSeed ||
        needsDriveBackfill ||
        hasStalePendingNote ||
        seedAdvancedStatus ||
        needsDurationBackfill ||
        hasLegacyPrefixedTitle
      ) {
        topics.push({
          ...clean,
          title: hasLegacyPrefixedTitle ? seed.title : clean.title,
          durationLabel: clean.durationLabel || seed.durationLabel,
          status: isUntouchedSeed || seedAdvancedStatus ? seed.status : clean.status,
          gdriveBackedUp: seed.gdriveBackedUp || clean.gdriveBackedUp,
          gdriveUrl: clean.gdriveUrl || seed.gdriveUrl,
          notes: hasStalePendingNote && seed.notes ? seed.notes : clean.notes,
          fbStatus: seed.fbStatus || clean.fbStatus,
          fbVideoId: seed.fbVideoId || clean.fbVideoId,
          fbScheduledAtMs: seed.fbScheduledAtMs || clean.fbScheduledAtMs,
          fbScheduledLabel: seed.fbScheduledLabel || clean.fbScheduledLabel,
          fbCaption: seed.fbCaption || clean.fbCaption,
          fbDescription: seed.fbDescription || clean.fbDescription,
          fbHashtags: seed.fbHashtags?.length ? seed.fbHashtags : clean.fbHashtags,
          qaOverall: seed.qaOverall ?? clean.qaOverall,
          qaHook: seed.qaHook ?? clean.qaHook,
          createdAtMs:
            seed.createdAtMs > 0 &&
            seed.updatedAtMs > clean.updatedAtMs &&
            (isUntouchedSeed || seedAdvancedStatus || hasStalePendingNote)
              ? seed.createdAtMs
              : clean.createdAtMs,
          updatedAtMs: Math.max(clean.updatedAtMs, seed.updatedAtMs),
        });
        continue;
      }
    }
    topics.push(clean);
  }

  for (const seed of seeded) {
    if (!seenIds.has(seed.id) && !deletedSet.has(seed.id)) {
      topics.push({ ...seed });
      seenIds.add(seed.id);
    }
  }

  return {
    version: 1,
    topics,
    deletedSeedIds: Array.from(deletedSet),
  };
}

function getCanonicalSortTuple(item: StudioTopicItem): [number, number, string] {
  const m = item.id.match(/^ep(\d+)[-_]/i);
  // Explicit epNNN slugs always sort in true numeric order after pre-ep044 legacy slugs
  if (m) {
    return [1, Number.parseInt(m[1], 10), item.title];
  }
  return [0, item.createdAtMs || 0, item.title];
}

export function compareTopicsOldestFirst(a: StudioTopicItem, b: StudioTopicItem): number {
  const [groupA, valA, titleA] = getCanonicalSortTuple(a);
  const [groupB, valB, titleB] = getCanonicalSortTuple(b);
  if (groupA !== groupB) return groupA - groupB;
  if (valA !== valB) return valA - valB;
  return titleA.localeCompare(titleB);
}

/**
 * Assigns canonical reel numbers (`EP001..EPNNN`) in chronological order:
 *  - Explicit `epNNN[-_]` slugs keep their exact canonical number (matching Obsidian & Drive
 *    even when historical numbers like EP052 were skipped).
 *  - Legacy / custom unprefixed slugs receive sequential unused numbers (`1..43`, etc.).
 */
export function buildEpisodeNumberMap(topics: StudioTopicItem[]): Map<string, number> {
  const ordered = [...topics].sort(compareTopicsOldestFirst);
  const map = new Map<string, number>();
  const used = new Set<number>();

  for (const item of ordered) {
    const m = item.id.match(/^ep(\d+)[-_]/i);
    if (m) {
      const explicitNum = Number.parseInt(m[1], 10);
      if (Number.isFinite(explicitNum) && explicitNum > 0 && !used.has(explicitNum)) {
        map.set(item.id, explicitNum);
        used.add(explicitNum);
      }
    }
  }

  let nextNum = 1;
  for (const item of ordered) {
    if (map.has(item.id)) continue;
    while (used.has(nextNum)) nextNum += 1;
    map.set(item.id, nextNum);
    used.add(nextNum);
    nextNum += 1;
  }

  return map;
}

export function formatEpisodeCode(num: number | undefined): string {
  if (!num || !Number.isFinite(num) || num <= 0) return "—";
  return `EP${String(Math.round(num)).padStart(3, "0")}`;
}

export function sortTopics(
  topics: StudioTopicItem[],
  sortOrder: TopicSortOrder
): StudioTopicItem[] {
  return [...topics].sort((a, b) =>
    sortOrder === "oldest"
      ? compareTopicsOldestFirst(a, b)
      : compareTopicsOldestFirst(b, a)
  );
}

export function filterTopics(
  topics: StudioTopicItem[],
  opts: {
    search: string;
    series: TopicSeriesCategory | "all";
    backupFilter: TopicBackupFilter;
    statusFilter?: TopicStatusFilter;
    sortOrder?: TopicSortOrder;
  }
): StudioTopicItem[] {
  const query = opts.search.trim().toLowerCase();
  const statusFilter = opts.statusFilter ?? "all";

  const filtered = topics.filter((item) => {
    if (opts.series !== "all" && item.series !== opts.series) {
      return false;
    }
    if (opts.backupFilter === "backed_up" && !item.gdriveBackedUp) {
      return false;
    }
    if (opts.backupFilter === "not_backed_up" && item.gdriveBackedUp) {
      return false;
    }
    if (statusFilter === "pending_approval" && item.status !== "rendered") {
      return false;
    }
    if (statusFilter === "scheduled" && item.status !== "scheduled") {
      return false;
    }
    if (statusFilter === "approved" && item.status !== "approved" && item.status !== "published") {
      return false;
    }
    if (statusFilter === "voiced_only" && item.status !== "voiced" && item.status !== "idea" && item.status !== "scripted") {
      return false;
    }
    if (query) {
      const haystack = `${item.title} ${item.id} ${item.voiceFile} ${item.notes} ${item.series} ${item.fbScheduledLabel ?? ""}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return sortTopics(filtered, opts.sortOrder ?? "latest");
}

export function getUpcomingFbSchedule(
  topics: StudioTopicItem[],
  nowMs: number = Date.now()
): StudioTopicItem[] {
  return topics
    .filter(
      (item) =>
        (item.status === "scheduled" || (item.fbScheduledAtMs ?? 0) > nowMs) &&
        (item.fbScheduledAtMs ?? 0) > 0
    )
    .sort((a, b) => (a.fbScheduledAtMs ?? 0) - (b.fbScheduledAtMs ?? 0));
}

function toOneSentenceCaption(raw: string): string {
  const joined = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^(caption|hashtags)\s*:?$/i.test(line))
    .map((line) => line.replace(/^(caption|hashtags)\s*:\s*/i, "").trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (!joined) return "";
  const match = joined.match(/^(.*?(?<!\bDr)(?<!\bMr)(?<!\bMrs)(?<!\bSt)[.!?])(?:\s+|$)/);
  return (match ? match[1] : joined).trim();
}

function ensureFypLastHashtag(tags: string[]): string[] {
  const seen = new Set<string>();
  const nonFyp: string[] = [];
  for (const raw of tags) {
    const tok = raw.trim();
    if (!tok) continue;
    const norm = tok.startsWith("#") ? tok : `#${tok}`;
    const low = norm.toLowerCase();
    if (low === "#fyp" || seen.has(low)) continue;
    seen.add(low);
    nonFyp.push(norm);
  }
  const prefix = nonFyp.slice(0, 4);
  return [...prefix, "#fyp"];
}

export function formatFbPostText(item: StudioTopicItem): string {
  const parts: string[] = [];
  const cleanCaption = item.fbCaption ? toOneSentenceCaption(item.fbCaption) : "";
  if (cleanCaption) parts.push(cleanCaption);
  if (item.fbHashtags && item.fbHashtags.length > 0) {
    parts.push(ensureFypLastHashtag(item.fbHashtags).join(" "));
  }
  if (parts.length === 0) {
    return `${item.title}\n\n#SystemShapers #explorelearninnovate #fyp`;
  }
  return parts.join("\n\n");
}

const STATUS_LABEL_MAP = new Map<TopicProductionStatus, string>(
  TOPIC_STATUS_OPTIONS.map((opt) => [opt.value, opt.label])
);

export function formatTopicsForPrompt(topics: StudioTopicItem[]): string {
  const epMap = buildEpisodeNumberMap(topics);
  const maxEpNum = Math.max(topics.length, ...Array.from(epMap.values(), (v) => v || 0));
  const lines: string[] = [
    `SYSTEM SHAPERS — Existing Reels & Topics List (${topics.length} total: EP001–${formatEpisodeCode(maxEpNum)})`,
    "Use this list to remember all episodes we already have and avoid duplicates when suggesting new scripts or ideas:",
    "",
  ];

  for (const series of TOPIC_SERIES_LIST) {
    const items = topics
      .filter((t) => t.series === series)
      .sort((a, b) => (epMap.get(a.id) ?? 0) - (epMap.get(b.id) ?? 0));
    if (items.length === 0) continue;
    lines.push(`## ${series} (${items.length})`);
    for (const item of items) {
      const epCode = formatEpisodeCode(epMap.get(item.id));
      const statusLabel = STATUS_LABEL_MAP.get(item.status) ?? item.status;
      const meta = [item.durationLabel, statusLabel].filter(Boolean).join(" · ");
      lines.push(`- ${epCode} · ${item.title}${meta ? ` [${meta}]` : ""}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}

function escapeTopicCsvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function formatTopicsCsv(topics: StudioTopicItem[]): string {
  const epMap = buildEpisodeNumberMap(topics);
  const headers = [
    "Reel #",
    "ID",
    "Title",
    "Series",
    "Duration",
    "Status",
    "Date",
    "Drive Backed Up",
    "Drive URL",
    "QA Overall",
    "QA Hook",
    "Voice File",
    "Notes",
  ];
  const rows = topics.map((item) => [
    formatEpisodeCode(epMap.get(item.id)),
    item.id,
    item.title,
    item.series,
    item.durationLabel,
    STATUS_LABEL_MAP.get(item.status) ?? item.status,
    formatTopicDate(item.createdAtMs),
    item.gdriveBackedUp ? "Yes" : "No",
    item.gdriveUrl,
    item.qaOverall ?? "",
    item.qaHook ?? "",
    item.voiceFile,
    item.notes,
  ]);
  return (
    [headers.map(escapeTopicCsvCell).join(","), ...rows.map((r) => r.map(escapeTopicCsvCell).join(","))].join("\n") +
    "\n"
  );
}

export function topicsToXlsxRows(topics: StudioTopicItem[]): {
  headers: string[];
  rows: (string | number)[][];
} {
  const epMap = buildEpisodeNumberMap(topics);
  return {
    headers: [
      "Reel #",
      "ID",
      "Title",
      "Series",
      "Duration",
      "Status",
      "Date",
      "Drive Backed Up",
      "Drive URL",
      "QA Overall",
      "QA Hook",
      "Voice File",
      "Notes",
    ],
    rows: topics.map((item) => [
      formatEpisodeCode(epMap.get(item.id)),
      item.id,
      item.title,
      item.series,
      item.durationLabel,
      STATUS_LABEL_MAP.get(item.status) ?? item.status,
      formatTopicDate(item.createdAtMs),
      item.gdriveBackedUp ? "Yes" : "No",
      item.gdriveUrl,
      item.qaOverall ?? "",
      item.qaHook ?? "",
      item.voiceFile,
      item.notes,
    ]),
  };
}

export function formatTopicDate(createdAtMs: number): string {
  if (!Number.isFinite(createdAtMs) || createdAtMs <= 0) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "Asia/Manila",
    }).format(new Date(createdAtMs));
  } catch {
    return "—";
  }
}

export function computeTopicStats(topics: StudioTopicItem[]): TopicStats {
  const total = topics.length;
  const backedUp = topics.filter((item) => item.gdriveBackedUp).length;
  const pendingBackup = total - backedUp;
  const backupPercent = total === 0 ? 0 : Math.round((backedUp / total) * 100);
  const scheduledCount = topics.filter((item) => item.status === "scheduled").length;
  const pendingApprovalCount = topics.filter((item) => item.status === "rendered").length;
  return {
    total,
    backedUp,
    pendingBackup,
    backupPercent,
    scheduledCount,
    pendingApprovalCount,
  };
}

export function slugifyTopicId(
  title: string,
  existingIds: Set<string>
): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const root = base || "topic";
  if (!existingIds.has(root)) return root;

  let counter = 2;
  while (existingIds.has(`${root}-${counter}`)) {
    counter += 1;
  }
  return `${root}-${counter}`;
}
