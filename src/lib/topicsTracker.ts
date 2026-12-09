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
}

const VALID_SERIES = new Set<TopicSeriesCategory>(TOPIC_SERIES_LIST);
const VALID_STATUS = new Set<TopicProductionStatus>(
  TOPIC_STATUS_OPTIONS.map((opt) => opt.value)
);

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

  const topics: StudioTopicItem[] = [];
  const seenIds = new Set<string>();

  for (const entry of parsed.topics) {
    const clean = sanitizeTopicItem(entry, seededById);
    if (!clean || seenIds.has(clean.id)) continue;
    seenIds.add(clean.id);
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

export function sortTopics(
  topics: StudioTopicItem[],
  sortOrder: TopicSortOrder
): StudioTopicItem[] {
  return [...topics].sort((a, b) => {
    const diff =
      sortOrder === "oldest"
        ? a.createdAtMs - b.createdAtMs
        : b.createdAtMs - a.createdAtMs;
    if (diff !== 0) return diff;
    return a.title.localeCompare(b.title);
  });
}

export function filterTopics(
  topics: StudioTopicItem[],
  opts: {
    search: string;
    series: TopicSeriesCategory | "all";
    backupFilter: TopicBackupFilter;
    sortOrder?: TopicSortOrder;
  }
): StudioTopicItem[] {
  const query = opts.search.trim().toLowerCase();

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
    if (query) {
      const haystack = `${item.title} ${item.id} ${item.voiceFile} ${item.notes} ${item.series}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  return sortTopics(filtered, opts.sortOrder ?? "latest");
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
  return {
    total,
    backedUp,
    pendingBackup,
    backupPercent,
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
