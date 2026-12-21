import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PIXEL_CORTEX_ASSETS,
  PIXEL_CORTEX_BRAND,
  PIXEL_CORTEX_EPISODES,
} from "../data/pixelCortexData";

describe("Pixel Cortex brand & data invariants", () => {
  it("enforces zero voiceover on Pixel Cortex brand and every episode", () => {
    assert.equal(PIXEL_CORTEX_BRAND.name, "Pixel Cortex");
    assert.equal(PIXEL_CORTEX_BRAND.voiceoverAllowed, false);
    for (const ep of PIXEL_CORTEX_EPISODES) {
      assert.equal(ep.voiceoverAllowed, false);
      assert.equal(ep.renderMode, "pure_pixel_only");
      assert.equal(ep.fbCopy.hashtags.length, 5);
    }
  });

  it("includes all 14 unique standardized pure-pixel asset IDs", () => {
    assert.equal(PIXEL_CORTEX_ASSETS.length, 14);
    const ids = new Set(PIXEL_CORTEX_ASSETS.map((a) => a.assetId));
    assert.equal(ids.size, 14);
    for (const id of ids) {
      assert.match(id, /^(BODY|ANAT|CELL)-/);
    }
  });

  it("preserves exact ep001_scraped_knee and ep002_wrinkled_fingers subtitles, queued ep003, and strict brand separation", () => {
    const ep1 = PIXEL_CORTEX_EPISODES.find((e) => e.episodeId === "ep001_scraped_knee");
    assert.ok(ep1);
    assert.equal(ep1.status, "PENDING_REVIEW");
    assert.deepEqual(
      ep1.beats.map((b) => b.subtitle),
      [
        "You just scraped your knee...",
        "Your skin's protective layer is damaged.",
        "Blood escapes. Platelets rush to help.",
        "They help form a protective clot.",
        "The clot dries into a protective scab.",
        "New skin cells begin repairing the damage!",
      ]
    );

    const ep2 = PIXEL_CORTEX_EPISODES.find((e) => e.episodeId === "ep002_wrinkled_fingers");
    assert.ok(ep2);
    assert.equal(ep2.status, "PENDING_REVIEW");
    assert.equal(ep2.durationSec, 35);
    assert.equal(ep2.fbCopy.hashtags.length, 5);
    assert.deepEqual(
      ep2.beats.map((b) => b.subtitle),
      [
        "WHY DO YOUR FINGERS WRINKLE IN WATER?",
        "IT'S NOT JUST WATER SOAKING IN!",
        "YOUR NERVOUS SYSTEM IS INVOLVED.",
        "BLOOD VESSELS NARROW BENEATH YOUR SKIN.",
        "THIS CREATES THE WRINKLED APPEARANCE.",
        "YOUR BODY IS FULL OF SURPRISES!",
      ]
    );

    const ep3 = PIXEL_CORTEX_EPISODES.find((e) => e.episodeId === "ep003_bruise_outline");
    assert.ok(ep3);
    assert.equal(ep3.status, "QUEUED");

    const serialized = JSON.stringify({ PIXEL_CORTEX_BRAND, PIXEL_CORTEX_EPISODES, PIXEL_CORTEX_ASSETS });
    for (const forbidden of ["System Shapers", "SYSTEM SHAPERS", "Juan", "Kasaysayan", "Tagalog"]) {
      assert.ok(!serialized.includes(forbidden), `Forbidden brand term found: ${forbidden}`);
    }
  });
});
