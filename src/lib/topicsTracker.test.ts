import test from "node:test";
import assert from "node:assert/strict";
import { SEEDED_TOPICS, type StudioTopicItem } from "../data/topicsData";
import {
  computeTopicStats,
  createDefaultTopicsEnvelope,
  filterTopics,
  formatTopicDate,
  normalizeDriveUrl,
  normalizeStoredTopicsEnvelope,
  slugifyTopicId,
  sortTopics,
} from "./topicsTracker";

test("SEEDED_TOPICS contains 12 verified episodes with 9 backed up and 3 pending", () => {
  assert.equal(SEEDED_TOPICS.length, 12);
  const stats = computeTopicStats(SEEDED_TOPICS);
  assert.deepEqual(stats, {
    total: 12,
    backedUp: 9,
    pendingBackup: 3,
    backupPercent: 75,
  });

  for (const item of SEEDED_TOPICS) {
    if (item.gdriveBackedUp) {
      assert.match(item.gdriveUrl, /^https:\/\/drive\.google\.com\/drive\/folders\//);
    } else {
      assert.equal(item.gdriveUrl, "");
    }
  }
});

test("computeTopicStats handles empty arrays cleanly", () => {
  assert.deepEqual(computeTopicStats([]), {
    total: 0,
    backedUp: 0,
    pendingBackup: 0,
    backupPercent: 0,
  });
});

test("normalizeDriveUrl allows http(s) URLs and rejects unsafe or invalid schemes", () => {
  assert.equal(
    normalizeDriveUrl("  https://drive.google.com/drive/folders/abc123 "),
    "https://drive.google.com/drive/folders/abc123"
  );
  assert.equal(normalizeDriveUrl("http://example.com/folder"), "http://example.com/folder");
  assert.equal(normalizeDriveUrl("javascript:alert(1)"), "");
  assert.equal(normalizeDriveUrl("data:text/html,hi"), "");
  assert.equal(normalizeDriveUrl("not a url"), "");
  assert.equal(normalizeDriveUrl("   "), "");
});

test("normalizeStoredTopicsEnvelope preserves edits, custom topics, deleted seeds, and appends new seeds", () => {
  const customTopic: StudioTopicItem = {
    id: "alamat-ng-saging",
    title: "Alamat ng Saging",
    series: "Mga Alamat",
    durationLabel: "60s",
    voiceFile: "",
    status: "idea",
    gdriveBackedUp: false,
    gdriveUrl: "",
    notes: "Upcoming script",
    isSeeded: false,
    createdAtMs: 12345,
    updatedAtMs: 12345,
  };

  const senSeed = SEEDED_TOPICS.find((t) => t.id === "bakit-24-senador");
  assert.ok(senSeed);
  const modifiedSeed: StudioTopicItem = {
    ...senSeed,
    gdriveBackedUp: true,
    gdriveUrl: "https://drive.google.com/drive/folders/updated24",
    updatedAtMs: 99999,
  };

  const remainingSeeds = SEEDED_TOPICS.filter(
    (t) =>
      t.id !== "bakit-24-senador" &&
      t.id !== "bagong-taon-sa-pilipinas" &&
      t.id !== "bakit-may-tali-sa-ilong-ang-kalabaw" &&
      t.id !== "alamat-ng-kasal-ng-mga-tikbalang"
  );

  const rawStored = {
    version: 1,
    topics: [
      modifiedSeed,
      customTopic,
      ...remainingSeeds, // simulate missing deleted seed & 2 newly introduced seeds
    ],
    deletedSeedIds: ["bagong-taon-sa-pilipinas"],
  };

  const normalized = normalizeStoredTopicsEnvelope(rawStored, SEEDED_TOPICS);

  // Modified seed preserved
  const senador = normalized.topics.find((t) => t.id === "bakit-24-senador");
  assert.ok(senador);
  assert.equal(senador.gdriveBackedUp, true);
  assert.equal(senador.gdriveUrl, "https://drive.google.com/drive/folders/updated24");

  // Custom topic preserved
  assert.ok(normalized.topics.some((t) => t.id === "alamat-ng-saging"));

  // Deleted seed stays deleted
  assert.equal(
    normalized.topics.some((t) => t.id === "bagong-taon-sa-pilipinas"),
    false
  );
  assert.deepEqual(normalized.deletedSeedIds, ["bagong-taon-sa-pilipinas"]);

  // Unseen seeds merged automatically
  assert.ok(
    normalized.topics.some((t) => t.id === "bakit-may-tali-sa-ilong-ang-kalabaw")
  );
  assert.ok(
    normalized.topics.some((t) => t.id === "alamat-ng-kasal-ng-mga-tikbalang")
  );
});

test("normalizeStoredTopicsEnvelope falls back cleanly on corrupt input", () => {
  const fromNull = normalizeStoredTopicsEnvelope(null);
  assert.equal(fromNull.topics.length, SEEDED_TOPICS.length);

  const fromInvalid = normalizeStoredTopicsEnvelope({ topics: "bad" });
  assert.deepEqual(fromInvalid, createDefaultTopicsEnvelope());
});

test("filterTopics filters by search query, series category, and backup status", () => {
  const all = SEEDED_TOPICS;

  const tikbalang = filterTopics(all, {
    search: "kinakasal",
    series: "all",
    backupFilter: "all",
  });
  assert.equal(tikbalang.length, 1);
  assert.equal(tikbalang[0].id, "alamat-ng-kasal-ng-mga-tikbalang");

  const henyo = filterTopics(all, {
    search: "",
    series: "Mga Henyo ng Pilipinas",
    backupFilter: "backed_up",
  });
  assert.equal(henyo.length, 3);

  const pending = filterTopics(all, {
    search: "",
    series: "all",
    backupFilter: "not_backed_up",
  });
  assert.equal(pending.length, 3);
});

test("slugifyTopicId avoids collisions", () => {
  const existing = new Set(["alamat-ng-pinya", "alamat-ng-pinya-2"]);
  assert.equal(slugifyTopicId("Alamat ng Pinya!", existing), "alamat-ng-pinya-3");
  assert.equal(slugifyTopicId("Lapu-Lapu", existing), "lapu-lapu");
  assert.equal(slugifyTopicId("???", existing), "topic");
});

test("sortTopics and filterTopics order by latest to oldest and oldest to latest", () => {
  const latestFirst = sortTopics(SEEDED_TOPICS, "latest");
  assert.equal(latestFirst[0].id, "alamat-ng-kasal-ng-mga-tikbalang");
  assert.equal(latestFirst[latestFirst.length - 1].id, "alamat-ng-pinya");

  const oldestFirst = sortTopics(SEEDED_TOPICS, "oldest");
  assert.equal(oldestFirst[0].id, "alamat-ng-pinya");
  assert.equal(oldestFirst[oldestFirst.length - 1].id, "alamat-ng-kasal-ng-mga-tikbalang");

  const filteredOldest = filterTopics(SEEDED_TOPICS, {
    search: "",
    series: "Mga Alamat",
    backupFilter: "all",
    sortOrder: "oldest",
  });
  assert.deepEqual(
    filteredOldest.map((t) => t.id),
    ["alamat-ng-pinya", "alamat-ng-niyog", "alamat-ng-kasal-ng-mga-tikbalang"]
  );
});

test("normalizeStoredTopicsEnvelope backfills createdAtMs for legacy entries", () => {
  const legacySeed = { ...SEEDED_TOPICS[0] } as Partial<StudioTopicItem>;
  delete legacySeed.createdAtMs;

  const restored = normalizeStoredTopicsEnvelope({
    version: 1,
    topics: [legacySeed],
    deletedSeedIds: [],
  });
  const matched = restored.topics.find(
    (t) => t.id === "alamat-ng-kasal-ng-mga-tikbalang"
  );
  assert.ok(matched);
  assert.equal(matched.createdAtMs, SEEDED_TOPICS[0].createdAtMs);
});

test("formatTopicDate formats Asia/Manila dates cleanly", () => {
  assert.equal(formatTopicDate(SEEDED_TOPICS[0].createdAtMs), "Dec 9, 2026");
  assert.equal(
    formatTopicDate(SEEDED_TOPICS[SEEDED_TOPICS.length - 1].createdAtMs),
    "Dec 7, 2026"
  );
  assert.equal(formatTopicDate(0), "—");
});
