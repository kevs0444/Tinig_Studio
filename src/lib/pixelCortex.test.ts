import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PIXEL_CORTEX_ASSETS,
  PIXEL_CORTEX_BRAND,
  PIXEL_CORTEX_DRIVE_ROOT_URL,
  PIXEL_CORTEX_EPISODES,
} from "../data/pixelCortexData";

describe("Pixel Cortex brand & data invariants (v1 legacy + v2 Omni Flash)", () => {
  it("preserves legacy v1 EP001–EP035 invariants and enforces v2 Omni Flash invariants", () => {
    assert.equal(PIXEL_CORTEX_BRAND.name, "Pixel Cortex");
    assert.match(PIXEL_CORTEX_DRIVE_ROOT_URL, /^https:\/\/drive\.google\.com\/drive\/folders\//);
    assert.ok(PIXEL_CORTEX_EPISODES.length >= 35, `Expected at least 35 episodes, got ${PIXEL_CORTEX_EPISODES.length}`);

    for (const ep of PIXEL_CORTEX_EPISODES) {
      assert.ok(
        ep.renderMode === "pure_pixel_only" || ep.renderMode === "omni_flash_8bit",
        `Unexpected renderMode for ${ep.episodeId}: ${ep.renderMode}`
      );
      if (ep.renderMode === "pure_pixel_only") {
        assert.equal(ep.voiceoverAllowed, false);
        assert.equal(ep.gdriveBackedUp, true);
        assert.match(ep.gdriveUrl, /^https:\/\/drive\.google\.com\/drive\/folders\//);
      } else {
        // v2 Google Omni Flash 8-Bit invariants
        assert.equal(ep.durationSec, 30);
        assert.equal(ep.beats.length, 3);
      }
      assert.ok(
        ep.status === "QUEUED" ||
          ep.status === "APPROVED" ||
          ep.status === "PENDING_REVIEW" ||
          ep.status === "PUBLISHED",
        `Unexpected status for ${ep.episodeId}: ${ep.status}`
      );
      assert.equal(ep.fbCopy.hashtags.length, 5);
      assert.equal(new Set(ep.fbCopy.hashtags.map((t) => t.toLowerCase())).size, 5);
      assert.ok(!ep.fbCopy.hashtags.includes("#PixelCortex"));
      assert.ok(!ep.fbCopy.hashtags.includes("#ScienceInPixels"));
      assert.doesNotMatch(ep.fbCopy.hookCaption, /\n/);
      assert.doesNotMatch(ep.fbCopy.hookCaption, /^\s*(Caption|Hashtags)\s*:/im);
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

  it("preserves exact ep001_scraped_knee and ep002_wrinkled_fingers subtitles and strict brand separation", () => {
    const ep1 = PIXEL_CORTEX_EPISODES.find((e) => e.episodeId === "ep001_scraped_knee");
    assert.ok(ep1);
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

    for (const requiredId of [
      "ep003_brain_freeze",
      "ep004_goosebumps",
      "ep005_eyelid_twitch",
      "ep006_why_do_we_get_hiccups",
      "ep007_pins_and_needles",
      "ep008_seeing_stars",
      "ep009_muscle_cramps",
      "ep010_sneeze_reflex",
      "ep011_stomach_growling",
      "ep015_running_side_stitch",
      "ep020_joint_cracking",
      "ep025_why_we_get_sleepy",
      "ep026_pushup_biomechanics",
      "ep027_how_heart_pumps_blood",
      "ep028_skin_injury_immune_response",
      "ep029_how_brain_sends_signals",
      "ep030_how_lungs_breathe",
      "ep031_funny_bone",
      "ep032_spicy_mouth",
      "ep033_stomach_drop",
      "ep034_laughing_tears",
      "ep035_loud_chewing",
    ]) {
      assert.ok(PIXEL_CORTEX_EPISODES.some((e) => e.episodeId === requiredId), `Missing ${requiredId}`);
    }

    const serialized = JSON.stringify({
      PIXEL_CORTEX_BRAND,
      PIXEL_CORTEX_DRIVE_ROOT_URL,
      PIXEL_CORTEX_EPISODES,
      PIXEL_CORTEX_ASSETS,
    });
    for (const forbidden of ["System Shapers", "SYSTEM SHAPERS", "Juan", "Kasaysayan", "Tagalog"]) {
      assert.ok(!serialized.includes(forbidden), `Forbidden brand term found: ${forbidden}`);
    }
  });
});
