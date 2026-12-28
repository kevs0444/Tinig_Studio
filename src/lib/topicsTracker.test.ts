import test from "node:test";
import assert from "node:assert/strict";
import { SEEDED_TOPICS, type StudioTopicItem } from "../data/topicsData";
import {
  buildEpisodeNumberMap,
  computeTopicStats,
  createDefaultTopicsEnvelope,
  filterTopics,
  formatEpisodeCode,
  formatFbPostText,
  formatTopicDate,
  formatTopicsForPrompt,
  getUpcomingFbSchedule,
  normalizeDriveUrl,
  normalizeStoredTopicsEnvelope,
  slugifyTopicId,
  sortTopics,
} from "./topicsTracker";

test("SEEDED_TOPICS contains all 18 episodes plus unproduced voiceovers", () => {
  assert.ok(SEEDED_TOPICS.length >= 18);
  assert.ok(SEEDED_TOPICS.some((t) => t.id === "alamat-ng-bahaghari"));
  assert.ok(SEEDED_TOPICS.some((t) => t.id === "love-padlock" && t.series === "Kultura ng Mundo"));
  assert.ok(SEEDED_TOPICS.some((t) => t.id === "bakit-pango-ang-ilong"));
  assert.ok(SEEDED_TOPICS.some((t) => t.id === "may-utang-ka-bang-170k"));

  const stats = computeTopicStats(SEEDED_TOPICS);
  assert.equal(stats.total, SEEDED_TOPICS.length);
  assert.ok(stats.backedUp >= 18);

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
    scheduledCount: 0,
    pendingApprovalCount: 0,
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
    updatedAtMs: 9999999999999,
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
    topics: [modifiedSeed, customTopic, ...remainingSeeds],
    deletedSeedIds: ["bagong-taon-sa-pilipinas"],
  };

  const normalized = normalizeStoredTopicsEnvelope(rawStored, SEEDED_TOPICS);

  const senador = normalized.topics.find((t) => t.id === "bakit-24-senador");
  assert.ok(senador);
  assert.equal(senador.gdriveBackedUp, true);
  assert.equal(senador.gdriveUrl, "https://drive.google.com/drive/folders/updated24");

  assert.ok(normalized.topics.some((t) => t.id === "alamat-ng-saging"));
  assert.equal(normalized.topics.some((t) => t.id === "bagong-taon-sa-pilipinas"), false);
  assert.deepEqual(normalized.deletedSeedIds, ["bagong-taon-sa-pilipinas"]);
  assert.ok(normalized.topics.some((t) => t.id === "bakit-may-tali-sa-ilong-ang-kalabaw"));
  assert.ok(normalized.topics.some((t) => t.id === "alamat-ng-kasal-ng-mga-tikbalang"));
});

test("normalizeStoredTopicsEnvelope falls back cleanly on corrupt input", () => {
  const fromNull = normalizeStoredTopicsEnvelope(null);
  assert.equal(fromNull.topics.length, SEEDED_TOPICS.length);

  const fromInvalid = normalizeStoredTopicsEnvelope({ topics: "bad" });
  assert.deepEqual(fromInvalid, createDefaultTopicsEnvelope());
});

test("filterTopics filters by search query, series category, statusFilter, and backup status", () => {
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

  const mundo = filterTopics(all, {
    search: "",
    series: "Kultura ng Mundo",
    backupFilter: "all",
  });
  assert.equal(mundo.length, 1);
  assert.equal(mundo[0].id, "love-padlock");

  const approved = filterTopics(all, {
    search: "",
    series: "all",
    backupFilter: "all",
    statusFilter: "approved",
  });
  assert.ok(approved.length >= 23);
});

test("getUpcomingFbSchedule returns sorted future scheduled Reels and formatFbPostText formats copy", () => {
  const slot2: StudioTopicItem = {
    ...SEEDED_TOPICS[0],
    id: "slot-2",
    title: "Slot 6PM",
    status: "scheduled",
    fbScheduledAtMs: 2_000_000_000_000,
    fbScheduledLabel: "Dec 18, 2026 · 6:00 PM PHT",
    fbCaption: "Alam mo ba?",
    fbDescription: "Maikling kwento.",
    fbHashtags: ["#SystemShapers", "#ExploreLearnInnovate"],
  };
  const slot1: StudioTopicItem = {
    ...SEEDED_TOPICS[0],
    id: "slot-1",
    title: "Slot 12PM",
    status: "scheduled",
    fbScheduledAtMs: 1_900_000_000_000,
    fbScheduledLabel: "Dec 18, 2026 · 12:00 PM PHT",
  };

  const upcoming = getUpcomingFbSchedule([slot2, slot1, ...SEEDED_TOPICS], 1_800_000_000_000);
  assert.deepEqual(
    upcoming.map((t) => t.id),
    ["slot-1", "slot-2"]
  );

  const fbText = formatFbPostText(slot2);
  assert.match(fbText, /Alam mo ba\?/);
  assert.match(fbText, /#SystemShapers #ExploreLearnInnovate/);
  assert.doesNotMatch(fbText, /Maikling kwento\./);
});

test("slugifyTopicId avoids collisions", () => {
  const existing = new Set(["alamat-ng-pinya", "alamat-ng-pinya-2"]);
  assert.equal(slugifyTopicId("Alamat ng Pinya!", existing), "alamat-ng-pinya-3");
  assert.equal(slugifyTopicId("Lapu-Lapu", existing), "lapu-lapu");
  assert.equal(slugifyTopicId("???", existing), "topic");
});

test("sortTopics orders by latest to oldest and oldest to latest", () => {
  const latestFirst = sortTopics(SEEDED_TOPICS, "latest");
  const oldestFirst = sortTopics(SEEDED_TOPICS, "oldest");
  assert.ok(latestFirst[0].createdAtMs >= latestFirst[latestFirst.length - 1].createdAtMs);
  assert.ok(oldestFirst[0].createdAtMs <= oldestFirst[oldestFirst.length - 1].createdAtMs);
});

test("normalizeStoredTopicsEnvelope backfills verified Drive links onto stale Pending localStorage rows while keeping Published status", () => {
  const staleBrowserRow: StudioTopicItem = {
    id: "bakit-24-senador",
    title: "Bakit 24 Lang ang Senador ng Pilipinas?",
    series: "Kasaysayan ng Pilipinas",
    durationLabel: "83s",
    voiceFile: "Senador.mp3",
    status: "published",
    gdriveBackedUp: false,
    gdriveUrl: "",
    notes: "Pending GDrive upload (1987 Constitution)",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-09T23:12:12+08:00"),
    updatedAtMs: Date.parse("2026-12-10T10:00:00+08:00"),
  };

  const normalized = normalizeStoredTopicsEnvelope(
    { version: 1, topics: [staleBrowserRow], deletedSeedIds: [] },
    SEEDED_TOPICS
  );
  const senador = normalized.topics.find((t) => t.id === "bakit-24-senador");
  assert.ok(senador);
  assert.equal(senador.status, "published");
  assert.equal(senador.gdriveBackedUp, true);
  assert.match(senador.gdriveUrl, /^https:\/\/drive\.google\.com\/drive\/folders\//);
  assert.doesNotMatch(senador.notes, /Pending GDrive upload/i);
});

test("normalizeStoredTopicsEnvelope advances forward pipeline statuses (voiced -> rendered -> published)", () => {
  const cachedVoiced: StudioTopicItem = {
    id: "bakit-bawal-magwalis-sa-gabi",
    title: "Bakit Bawal Magwalis sa Gabi?",
    series: "Kultura ng Pilipinas",
    durationLabel: "71s",
    voiceFile: "Walis_sa-Gabi.mp3",
    status: "voiced",
    gdriveBackedUp: false,
    gdriveUrl: "",
    notes: "In progress locally",
    isSeeded: true,
    createdAtMs: Date.parse("2026-12-16T02:15:00+08:00"),
    updatedAtMs: Date.parse("2026-12-16T03:00:00+08:00"),
  };

  const normalized = normalizeStoredTopicsEnvelope(
    { version: 1, topics: [cachedVoiced], deletedSeedIds: [] },
    SEEDED_TOPICS
  );
  const walis = normalized.topics.find((t) => t.id === "bakit-bawal-magwalis-sa-gabi");
  assert.ok(walis);
  assert.equal(walis.status, "published");
  assert.equal(walis.gdriveBackedUp, true);
  assert.match(walis.gdriveUrl, /^https:\/\/drive\.google\.com\/drive\/folders\//);
});

test("formatTopicsForPrompt builds a ChatGPT-ready grouped topic list", () => {
  const text = formatTopicsForPrompt(SEEDED_TOPICS);
  assert.match(text, /SYSTEM SHAPERS — Existing Topics List/);
  assert.match(text, /## Kultura ng Pilipinas/);
  assert.match(text, /## Mga Alamat/);
  assert.match(text, /## Kultura ng Mundo/);
  assert.match(text, /Alamat ng Bahaghari/);
  assert.match(text, /Bakit May Mga Love Padlock sa Tulay\?/);
});

test("formatTopicDate formats Asia/Manila dates cleanly", () => {
  const dec9 = Date.parse("2026-12-09T23:58:12+08:00");
  assert.equal(formatTopicDate(dec9), "Dec 9, 2026");
  assert.equal(formatTopicDate(0), "—");
});

test("buildEpisodeNumberMap produces continuous gap-free EP001-EP063 numbering matching Drive and Obsidian", () => {
  const epMap = buildEpisodeNumberMap(SEEDED_TOPICS);
  const nums = Array.from(epMap.values()).sort((a, b) => a - b);
  assert.equal(nums.length, 63);
  assert.deepEqual(
    nums,
    Array.from({ length: 63 }, (_, i) => i + 1)
  );
  assert.equal(formatEpisodeCode(epMap.get("alamat-ng-pinya")), "EP001");
  assert.equal(formatEpisodeCode(epMap.get("system-shapers-juan-intro")), "EP002");
  assert.equal(formatEpisodeCode(epMap.get("walang-pasok-noong-bata-ka")), "EP042");
  assert.equal(formatEpisodeCode(epMap.get("ep043_bakit_sinasabi_ang_tabi_tabi_po")), "EP043");
  assert.equal(formatEpisodeCode(epMap.get("ep061-ang-tsunami-sa-moro-gulf")), "EP061");
  assert.equal(formatEpisodeCode(epMap.get("ep062-ang-tatay-na-laging-nagpapanggap-na-hindi-pagod")), "EP062");
  assert.equal(formatEpisodeCode(epMap.get("ep063-bakit-nakaangat-sa-lupa-ang-mga-bahay-kubo")), "EP063");
});
