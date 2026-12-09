import test from "node:test";
import assert from "node:assert/strict";
import { SEEDED_TOPICS, type StudioTopicItem } from "../data/topicsData";
import {
  computeTopicStats,
  createDefaultTopicsEnvelope,
  filterTopics,
  normalizeDriveUrl,
  normalizeStoredTopicsEnvelope,
  slugifyTopicId,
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
    updatedAtMs: 12345,
  };

  const modifiedSeed: StudioTopicItem = {
    ...SEEDED_TOPICS[9], // bakit-24-senador
    gdriveBackedUp: true,
    gdriveUrl: "https://drive.google.com/drive/folders/updated24",
    updatedAtMs: 99999,
  };

  const rawStored = {
    version: 1,
    topics: [
      modifiedSeed,
      customTopic,
      ...SEEDED_TOPICS.slice(0, 8), // omit index 8 (bagong-taon-sa-pilipinas) as deleted, and index 10 & 11 as newly added seeds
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
