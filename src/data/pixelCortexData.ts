export interface PixelCortexBeat {
  id: string;
  timeRange: string;
  sceneTitle: string;
  subtitle: string;
  keywords: string[];
  sfxCue: string;
  visualFocus: string;
}

export interface PixelCortexFbCopy {
  hookCaption: string;
  hashtags: [string, string, string, string, string];
  altHook: string;
}

export type PixelCortexEpisodeStatus =
  | "QUEUED"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "PUBLISHED";

export const PIXEL_CORTEX_STATUS_OPTIONS: {
  value: PixelCortexEpisodeStatus;
  label: string;
}[] = [
  { value: "QUEUED", label: "Queued" },
  { value: "PENDING_REVIEW", label: "Pending Review" },
  { value: "APPROVED", label: "Approved" },
  { value: "PUBLISHED", label: "Published" },
];

export interface PixelCortexEpisode {
  episodeId: string;
  title: string;
  status: PixelCortexEpisodeStatus;
  durationSec: number;
  renderMode: "pure_pixel_only";
  voiceoverAllowed: false;
  audioSummary: string;
  outputPath: string;
  gdriveBackedUp: boolean;
  gdriveUrl: string;
  sourceBackupZip?: string;
  backupNotes?: string;
  beats: PixelCortexBeat[];
  fbCopy: PixelCortexFbCopy;
}

export interface PixelCortexAsset {
  assetId: string;
  name: string;
  system: string;
  category: "character" | "body_part" | "anatomy" | "cell" | "process";
  accuracyTier: "accurate" | "simplified_educational";
  approvalStatus: "draft" | "approved";
}

export const PIXEL_CORTEX_DRIVE_ROOT_URL =
  "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z";

export const PIXEL_CORTEX_BRAND = {
  id: "pixel_cortex",
  name: "Pixel Cortex",
  engine: "PIXEL ENGINE (pure_pixel_only)",
  language: "English (Subtitles Only)",
  resolution: "1080x1920 @ 30 FPS",
  voiceoverAllowed: false as const,
} as const;

export const PIXEL_CORTEX_EPISODES: PixelCortexEpisode[] = [
  {
    "episodeId": "ep001_scraped_knee",
    "title": "What Happens Inside Your Body When You Get a Scraped Knee?",
    "status": "APPROVED",
    "durationSec": 30,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP001 - What Happens Inside Your Body When You Get a Scraped Knee/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1U-LzkhssDJD9cyzjUjbM1tT4j553jlRR",
    "sourceBackupZip": "ep001_scraped_knee-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01_accident",
        "timeRange": "00:00–00:04",
        "sceneTitle": "The Accident",
        "subtitle": "You just scraped your knee...",
        "keywords": [
          "scraped",
          "knee"
        ],
        "sfxCue": "8-bit footsteps, retro impact starburst, digital damage blip",
        "visualFocus": "Fixed-bone runner trip -> sculpted macro knee abrasion + reticle"
      },
      {
        "id": "scene_02_skin_layers",
        "timeRange": "00:04–00:09",
        "sceneTitle": "Inside Your Skin",
        "subtitle": "Your skin's protective layer is damaged.",
        "keywords": [
          "protective",
          "layer"
        ],
        "sfxCue": "Digital macro-to-micro transition whoosh + subtle ambience",
        "visualFocus": "3D skin cutaway revealing epidermis, dermis, capillaries, nerve endings"
      },
      {
        "id": "scene_03_blood_platelets",
        "timeRange": "00:09–00:15",
        "sceneTitle": "Blood and Platelets",
        "subtitle": "Blood escapes. Platelets rush to help.",
        "keywords": [
          "Blood",
          "Platelets"
        ],
        "sfxCue": "Low electronic pulse + micro blood-flow shimmer",
        "visualFocus": "Flowing crimson RBCs leaking upward vs. golden platelets rushing in"
      },
      {
        "id": "scene_04_clot_formation",
        "timeRange": "00:15–00:20",
        "sceneTitle": "Clot Formation",
        "subtitle": "They help form a protective clot.",
        "keywords": [
          "protective clot"
        ],
        "sfxCue": "8-bit digital activation clicks + weave ticks",
        "visualFocus": "Spiky activated platelets + ivory cross-linked fibrin mesh"
      },
      {
        "id": "scene_05_scab",
        "timeRange": "00:20–00:25",
        "sceneTitle": "The Scab",
        "subtitle": "The clot dries into a protective scab.",
        "keywords": [
          "dries",
          "scab"
        ],
        "sfxCue": "Soft pixel crackle + retro transition sweep",
        "visualFocus": "Macro pullback showing gradual Bayer-dithered scab drying"
      },
      {
        "id": "scene_06_healing",
        "timeRange": "00:25–00:30",
        "sceneTitle": "Healing",
        "subtitle": "New skin cells begin repairing the damage!",
        "keywords": [
          "skin cells",
          "repairing"
        ],
        "sfxCue": "Warm 8-bit healing melody + positive completion chime",
        "visualFocus": "New keratinocytes migrating beneath attached scab -> 'YOUR BODY IS AMAZING.'"
      }
    ],
    "fbCopy": {
      "hookCaption": "You scrape your knee—and in seconds, an emergency crew wakes up inside your skin.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ImmuneSystem",
        "#SkinScience"
      ],
      "altHook": "What really happens 1 second after you scrape your knee?"
    }
  },
  {
    "episodeId": "ep002_wrinkled_fingers",
    "title": "Why Do Your Fingers Wrinkle in Water?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP002 - Why Do Your Fingers Wrinkle in Water/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1Q6fFNRqxoPBodW6THI5zaQDt1pM2ze7L",
    "sourceBackupZip": "ep002_wrinkled_fingers-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01_hook",
        "timeRange": "00:00–00:05",
        "sceneTitle": "Wet Fingers Hook",
        "subtitle": "WHY DO YOUR FINGERS WRINKLE IN WATER?",
        "keywords": [
          "FINGERS",
          "WRINKLE"
        ],
        "sfxCue": "Water ripple chime + pixel splash blip",
        "visualFocus": "Close-up of submerged fingertips beginning to ridge"
      },
      {
        "id": "scene_02_myth",
        "timeRange": "00:05–00:11",
        "sceneTitle": "Not Just Soaking",
        "subtitle": "IT'S NOT JUST WATER SOAKING IN!",
        "keywords": [
          "NOT JUST",
          "SOAKING"
        ],
        "sfxCue": "Retro record-blip + cross-section zoom whoosh",
        "visualFocus": "Skin cross-section debunking passive water absorption"
      },
      {
        "id": "scene_03_nerves",
        "timeRange": "00:11–00:17",
        "sceneTitle": "Autonomic Signal",
        "subtitle": "YOUR NERVOUS SYSTEM IS INVOLVED.",
        "keywords": [
          "NERVOUS SYSTEM"
        ],
        "sfxCue": "Digital nerve impulse ping + soft synth pulse",
        "visualFocus": "Sympathetic nerve signal traveling down into fingertip dermis"
      },
      {
        "id": "scene_04_vessels",
        "timeRange": "00:17–00:23",
        "sceneTitle": "Vasoconstriction",
        "subtitle": "BLOOD VESSELS NARROW BENEATH YOUR SKIN.",
        "keywords": [
          "BLOOD VESSELS",
          "NARROW"
        ],
        "sfxCue": "Subtle hydraulic tighten sweep + micro blood-flow ticks",
        "visualFocus": "Capillaries constricting to reduce fingertip pulp volume"
      },
      {
        "id": "scene_05_ridges",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Rain-Tread Ridges",
        "subtitle": "THIS CREATES THE WRINKLED APPEARANCE.",
        "keywords": [
          "WRINKLED"
        ],
        "sfxCue": "Tactile pixel grip snap + bright reveal chord",
        "visualFocus": "Overlying skin pulling into rain-tread ridges for wet grip"
      },
      {
        "id": "scene_06_loop",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Seamless Loop Outro",
        "subtitle": "YOUR BODY IS FULL OF SURPRISES!",
        "keywords": [
          "SURPRISES"
        ],
        "sfxCue": "Warm looping cadence resolving back to frame 0",
        "visualFocus": "C1-continuous visual pullback looping cleanly into hook"
      }
    ],
    "fbCopy": {
      "hookCaption": "Your fingers wrinkle in water—but it's not soaking!",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#SkinScience",
        "#ScienceExplained"
      ],
      "altHook": "Your fingers don't wrinkle because they soak up water."
    }
  },
  {
    "episodeId": "ep003_brain_freeze",
    "title": "Why Does Eating Ice Cream Give You Brain Freeze?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP003 - Why Does Eating Ice Cream Give You Brain Freeze/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1yusCV_njQRkAh_2pN-8InLR5NAg2n8zp",
    "sourceBackupZip": "ep003_brain_freeze-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES ICE CREAM MAKE YOUR BRAIN HURT?",
        "keywords": [
          "WHY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "IT STARTS AT THE ROOF OF YOUR MOUTH.",
        "keywords": [
          "STARTS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "THE SUDDEN COLD TRIGGERS A RESPONSE.",
        "keywords": [
          "SUDDEN",
          "TRIGGERS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "YOUR TRIGEMINAL NERVE SENDS PAIN SIGNALS.",
        "keywords": [
          "TRIGEMINAL",
          "SIGNALS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "THAT'S WHY YOU FEEL IT IN YOUR HEAD!",
        "keywords": [
          "THAT'S"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "YOUR BRAIN ISN'T ACTUALLY FREEZING!",
        "keywords": [
          "ACTUALLY",
          "FREEZING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Why does cold ice cream make your forehead hurt?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Neuroscience",
        "#ScienceExplained"
      ],
      "altHook": "Your brain isn't actually freezing when you eat ice cream."
    }
  },
  {
    "episodeId": "ep004_goosebumps",
    "title": "Why Do We Get Goosebumps?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP004 - Why Do We Get Goosebumps/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1fpflgRpQK6P3O1isunxsEUWDPwYfNxlI",
    "sourceBackupZip": "ep004_goosebumps-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR SKIN GET BUMPY?",
        "keywords": [
          "WHY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "THAT'S CALLED GOOSEBUMPS!",
        "keywords": [
          "THAT'S",
          "CALLED"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "TINY MUSCLES ATTACH TO YOUR HAIR.",
        "keywords": [
          "MUSCLES",
          "ATTACH"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "THESE TINY MUSCLES CONTRACT!",
        "keywords": [
          "MUSCLES",
          "CONTRACT"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "IT HELPS FURRY MAMMALS TRAP WARM AIR!",
        "keywords": [
          "MAMMALS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "YOUR BODY STILL HAS THIS ANCIENT RESPONSE!",
        "keywords": [
          "ANCIENT",
          "RESPONSE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Why does your skin get bumpy when you're cold or scared?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#SkinScience",
        "#ScienceFacts"
      ],
      "altHook": "Tiny muscles under your skin cause every goosebump."
    }
  },
  {
    "episodeId": "ep005_eyelid_twitch",
    "title": "Why Does Your Eyelid Twitch?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP005 - Why Does Your Eyelid Twitch/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1221E2q6UPX_wP9MFXDdCos-msYtJUJBL",
    "sourceBackupZip": "ep005_eyelid_twitch-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR EYELID TWITCH?",
        "keywords": [
          "EYELID",
          "TWITCH"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "IT'S AN INVOLUNTARY MUSCLE CONTRACTION!",
        "keywords": [
          "INVOLUNTARY",
          "MUSCLE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "TINY MUSCLES AROUND YOUR EYE ARE MOVING.",
        "keywords": [
          "MUSCLES",
          "AROUND"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "FATIGUE, STRESS AND CAFFEINE CAN TRIGGER IT.",
        "keywords": [
          "FATIGUE",
          "STRESS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "MOST EYELID TWITCHES ARE HARMLESS.",
        "keywords": [
          "EYELID",
          "TWITCHES"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "YOUR BODY HAS ITS OWN LITTLE GLITCHES!",
        "keywords": [
          "LITTLE",
          "GLITCHES"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever felt your eyelid suddenly flutter out of nowhere?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#EyeAnatomy",
        "#Biomechanics"
      ],
      "altHook": "Your eyeball isn't twitching—this tiny muscle around it is."
    }
  },
  {
    "episodeId": "ep006_why_do_we_get_hiccups",
    "title": "Why Do We Get Hiccups?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP006 - Why Do We Get Hiccups/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1rlKTErN8AJWGIZgn4NuEMeBkiWoyYPEk",
    "sourceBackupZip": "ep006_why_do_we_get_hiccups-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO WE GET HICCUPS?",
        "keywords": [
          "HICCUPS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "IT STARTS WITH A MUSCLE BENEATH YOUR LUNGS!",
        "keywords": [
          "STARTS",
          "MUSCLE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "YOUR DIAPHRAGM SUDDENLY CONTRACTS!",
        "keywords": [
          "DIAPHRAGM",
          "SUDDENLY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "THEN YOUR VOCAL FOLDS CLOSE QUICKLY!",
        "keywords": [
          "QUICKLY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "THAT'S WHAT CREATES THE 'HIC' SOUND!",
        "keywords": [
          "THAT'S",
          "CREATES"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "YOUR BODY IS FULL OF SURPRISES!",
        "keywords": [
          "SURPRISES"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever wondered what actually makes that sudden \"hic\" sound?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#RespiratorySystem",
        "#Biomechanics"
      ],
      "altHook": "Your lungs aren't what makes the hiccup sound."
    }
  },
  {
    "episodeId": "ep007_pins_and_needles",
    "title": "Why Do You Get Pins and Needles?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP007 - Why Do You Get Pins and Needles/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "ep007_pins_and_needles-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR LEG FEEL LIKE THOUSANDS OF NEEDLES?",
        "keywords": [
          "THOUSANDS",
          "NEEDLES"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Sitting too long can COMPRESS your nerves.",
        "keywords": [
          "Sitting",
          "COMPRESS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "This disrupts their normal ELECTRICAL SIGNALS.",
        "keywords": [
          "disrupts",
          "normal"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "When pressure disappears, nerve signals start RECOVERING.",
        "keywords": [
          "pressure",
          "disappears"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "That's why you feel strange TINGLING sensations.",
        "keywords": [
          "That's",
          "strange"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "It's called PARESTHESIA. Your nerves are signaling again!",
        "keywords": [
          "called",
          "PARESTHESIA"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever stood up and felt strange tingling needles in your leg?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Neuroscience",
        "#ScienceFacts"
      ],
      "altHook": "Your leg didn't actually fall asleep—your nerves did this."
    }
  },
  {
    "episodeId": "ep008_seeing_stars",
    "title": "Why Do You See Spots After Looking at a Bright Light?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP008 - Why Do You See Spots After Looking at a Bright Light/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "ep008_seeing_stars-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO YOU SEE SPOTS AFTER A BRIGHT LIGHT?",
        "keywords": [
          "BRIGHT"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your RETINA contains light-sensitive cells.",
        "keywords": [
          "RETINA",
          "contains"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Bright light temporarily changes their RESPONSE.",
        "keywords": [
          "Bright",
          "temporarily"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "When you look away, your vision may show an AFTERIMAGE.",
        "keywords": [
          "vision",
          "AFTERIMAGE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "These spots aren't actually FLOATING in front of you.",
        "keywords": [
          "aren't",
          "actually"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "Your visual system is still ADJUSTING!",
        "keywords": [
          "visual",
          "system"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever look away from a bright lamp and see glowing spots?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#EyeAnatomy",
        "#Microbiology"
      ],
      "altHook": "Those glowing spots aren't floating in the room—your eye is adjusting."
    }
  },
  {
    "episodeId": "ep009_muscle_cramps",
    "title": "Why Do Your Muscles Suddenly Cramp?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP009 - Why Do Your Muscles Suddenly Cramp/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "ep009_muscle_cramps-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR MUSCLE SUDDENLY LOCK UP?",
        "keywords": [
          "MUSCLE",
          "SUDDENLY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your muscles contract to CREATE MOVEMENT.",
        "keywords": [
          "muscles",
          "contract"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Sometimes, they contract INVOLUNTARILY.",
        "keywords": [
          "Sometimes",
          "contract"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "FATIGUE and other factors can contribute to cramps.",
        "keywords": [
          "FATIGUE",
          "factors"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "The muscle suddenly becomes TIGHT and PAINFUL.",
        "keywords": [
          "muscle",
          "suddenly"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "That's a MUSCLE CRAMP! Your muscle needs to RELAX.",
        "keywords": [
          "That's",
          "MUSCLE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever woken up at night with your calf suddenly locking tight?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Biomechanics",
        "#ScienceFacts"
      ],
      "altHook": "Your calf isn't tearing during a cramp—this is happening instead."
    }
  },
  {
    "episodeId": "ep010_sneeze_reflex",
    "title": "Why Can't You Stop a Sneeze?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP010 - Why Can't You Stop a Sneeze/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "ep010_sneeze_reflex-source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY CAN'T YOU STOP A SNEEZE?",
        "keywords": [
          "SNEEZE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "DUST AND POLLEN can irritate your nose.",
        "keywords": [
          "POLLEN",
          "irritate"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "SENSORY NERVES send signals to your brain.",
        "keywords": [
          "SENSORY",
          "NERVES"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Your brain activates the SNEEZE REFLEX.",
        "keywords": [
          "activates",
          "SNEEZE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Your breathing muscles force AIR OUT!",
        "keywords": [
          "breathing",
          "muscles"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "ACHOO! Your body is clearing nasal IRRITANTS!",
        "keywords": [
          "clearing",
          "IRRITANTS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever felt that unstoppable tickle right before a sneeze?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Neuroscience",
        "#RespiratorySystem"
      ],
      "altHook": "Once your nose sends this signal, you can't stop the sneeze."
    }
  },
  {
    "episodeId": "ep011_stomach_growling",
    "title": "Why Does Your Stomach Make Strange Noises?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP011 - Why Does Your Stomach Make Strange Noises/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR STOMACH MAKE STRANGE NOISES?",
        "keywords": [
          "STOMACH",
          "STRANGE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your DIGESTIVE SYSTEM is always moving.",
        "keywords": [
          "DIGESTIVE",
          "SYSTEM"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Muscles push FOOD, LIQUID, and GAS through your gut.",
        "keywords": [
          "Muscles",
          "LIQUID"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "These movements can create GROWLING SOUNDS.",
        "keywords": [
          "movements",
          "create"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "It can happen when you're HUNGRY or even after eating.",
        "keywords": [
          "happen",
          "you're"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "Your digestive system is STILL WORKING!",
        "keywords": [
          "digestive",
          "system"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever heard your stomach rumble in a totally quiet room?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#DigestiveSystem",
        "#Biomechanics"
      ],
      "altHook": "Your stomach growling doesn't always mean you're hungry."
    }
  },
  {
    "episodeId": "ep012_onion_tears",
    "title": "Why Do Onions Make You Cry?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP012 - Why Do Onions Make You Cry/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO ONIONS MAKE YOU CRY?",
        "keywords": [
          "ONIONS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Cutting onions BREAKS their tiny cells.",
        "keywords": [
          "Cutting",
          "onions"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Chemical reactions create an EYE IRRITANT.",
        "keywords": [
          "Chemical",
          "reactions"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "The irritant reaches your eyes and triggers SENSORY NERVES.",
        "keywords": [
          "irritant",
          "reaches"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Your LACRIMAL GLANDS produce protective tears.",
        "keywords": [
          "LACRIMAL",
          "GLANDS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "That's why your eyes START WATERING!",
        "keywords": [
          "That's",
          "WATERING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever wondered why chopping one onion makes your eyes instantly water?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#EyeAnatomy",
        "#ScienceExplained"
      ],
      "altHook": "It's not the smell of onions making you cry—this reaction is."
    }
  },
  {
    "episodeId": "ep013_standing_dizziness",
    "title": "Why Do You Feel Dizzy When You Stand Up Too Fast?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP013 - Why Do You Feel Dizzy When You Stand Up Too Fast/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO YOU GET DIZZY WHEN YOU STAND UP?",
        "keywords": [
          "WHY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Standing suddenly shifts BLOOD toward your legs.",
        "keywords": [
          "Standing",
          "suddenly"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Your BLOOD PRESSURE may briefly DROP.",
        "keywords": [
          "PRESSURE",
          "briefly"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Your nervous system quickly adjusts your HEART and BLOOD VESSELS.",
        "keywords": [
          "nervous",
          "system"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Until then, you may feel LIGHTHEADED.",
        "keywords": [
          "LIGHTHEADED"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "This is called ORTHOSTATIC HYPOTENSION!",
        "keywords": [
          "called",
          "ORTHOSTATIC"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever stood up too fast and felt the room spin for a second?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#HeartHealth",
        "#ScienceFacts"
      ],
      "altHook": "That dizzy head rush when you stand up has a real medical name."
    }
  },
  {
    "episodeId": "ep014_why_we_yawn",
    "title": "Why Can't You Stop Yourself From Yawning?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP014 - Why Can't You Stop Yourself From Yawning/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY CAN'T YOU STOP YOURSELF FROM YAWNING?",
        "keywords": [
          "YOURSELF",
          "YAWNING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Yawning is an INVOLUNTARY BODY RESPONSE.",
        "keywords": [
          "Yawning",
          "INVOLUNTARY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Your brain coordinates your JAW and BREATHING MUSCLES.",
        "keywords": [
          "coordinates",
          "BREATHING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Your mouth opens as you take a DEEP BREATH.",
        "keywords": [
          "BREATH"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Even seeing someone YAWN can trigger one!",
        "keywords": [
          "seeing",
          "someone"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "Scientists are still studying WHY WE YAWN!",
        "keywords": [
          "Scientists",
          "studying"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Did just reading the word 'yawn' make you want to yawn?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#SleepScience",
        "#Neuroscience"
      ],
      "altHook": "Try watching this whole clip without yawning once."
    }
  },
  {
    "episodeId": "ep015_running_side_stitch",
    "title": "Why Does Your Side Hurt When You Run?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP015 - Why Does Your Side Hurt When You Run/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR SIDE HURT WHEN YOU RUN?",
        "keywords": [
          "WHY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Suddenly, a SHARP PAIN appears near your abdomen.",
        "keywords": [
          "Suddenly",
          "appears"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "This is called EXERCISE-RELATED ABDOMINAL PAIN.",
        "keywords": [
          "called",
          "EXERCISE-RELATED"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Repeated movement may contribute to the irritation.",
        "keywords": [
          "Repeated",
          "movement"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Scientists are still studying its EXACT CAUSE.",
        "keywords": [
          "Scientists",
          "studying"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "It's commonly called a SIDE STITCH!",
        "keywords": [
          "commonly",
          "called"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever felt a sudden sharp pain in your side mid-run?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#RespiratorySystem",
        "#Biomechanics"
      ],
      "altHook": "That sharp pain in your side when running has a scientific name."
    }
  },
  {
    "episodeId": "ep016_heart_racing_fear",
    "title": "Why Does Your Heart Race When You're Scared?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP016 - Why Does Your Heart Race When You're Scared/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR HEART RACE WHEN YOU'RE SCARED?",
        "keywords": [
          "YOU'RE",
          "SCARED"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your brain detects a possible THREAT.",
        "keywords": [
          "detects",
          "possible"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Your SYMPATHETIC NERVOUS SYSTEM activates.",
        "keywords": [
          "SYMPATHETIC",
          "NERVOUS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Adrenaline tells your HEART to beat faster.",
        "keywords": [
          "Adrenaline",
          "faster"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Your body prepares to FIGHT OR FLEE.",
        "keywords": [
          "prepares"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "That's your body's SURVIVAL RESPONSE!",
        "keywords": [
          "That's",
          "body's"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever felt your heart suddenly pound out of nowhere when something startles you?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Neuroscience",
        "#HumanAnatomy"
      ],
      "altHook": "Your brain doesn't release adrenaline—here's where it actually comes from."
    }
  },
  {
    "episodeId": "ep017_automatic_blinking",
    "title": "Why Do You Blink Without Thinking?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP017 - Why Do You Blink Without Thinking/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO YOU BLINK WITHOUT THINKING?",
        "keywords": [
          "WITHOUT",
          "THINKING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your eyelids close AUTOMATICALLY.",
        "keywords": [
          "eyelids",
          "AUTOMATICALLY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Each blink spreads a protective TEAR FILM.",
        "keywords": [
          "spreads",
          "protective"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "It keeps your CORNEA moist and protected.",
        "keywords": [
          "CORNEA",
          "protected"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Your facial muscles help CLOSE your eyelids.",
        "keywords": [
          "facial",
          "muscles"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "Blinking keeps your EYES HEALTHY!",
        "keywords": [
          "Blinking",
          "HEALTHY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "You just blinked without even noticing—and your eyes depend on it!",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#EyeAnatomy",
        "#Biomechanics"
      ],
      "altHook": "Every time you blink, your eyelids spread a microscopic shield across your cornea."
    }
  },
  {
    "episodeId": "ep018_ears_popping",
    "title": "Why Do Your Ears Pop on an Airplane?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP018 - Why Do Your Ears Pop on an Airplane/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO YOUR EARS POP ON AN AIRPLANE?",
        "keywords": [
          "AIRPLANE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Cabin pressure changes during FLIGHT.",
        "keywords": [
          "pressure",
          "changes"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "This creates a pressure difference across your EARDRUM.",
        "keywords": [
          "creates",
          "pressure"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Your EUSTACHIAN TUBE helps balance the pressure.",
        "keywords": [
          "EUSTACHIAN",
          "balance"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Swallowing or yawning can help it OPEN.",
        "keywords": [
          "Swallowing",
          "yawning"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "That's the POPPING SOUND you feel!",
        "keywords": [
          "That's",
          "POPPING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "That sudden muffled pop in your ears during takeoff is pure physics inside your head!",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#EarAnatomy",
        "#HeartHealth"
      ],
      "altHook": "Your eardrum isn't popping from sound—a hidden pressure tube just opened."
    }
  },
  {
    "episodeId": "ep019_cold_weather_runny_nose",
    "title": "Why Does Your Nose Run When It's Cold?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP019 - Why Does Your Nose Run When It's Cold/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DOES YOUR NOSE RUN WHEN IT'S COLD?",
        "keywords": [
          "WHY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Cold air enters your NASAL CAVITY.",
        "keywords": [
          "enters",
          "CAVITY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Your nose works to WARM and HUMIDIFY the air.",
        "keywords": [
          "HUMIDIFY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Cold air can stimulate mucus-producing TISSUES.",
        "keywords": [
          "stimulate",
          "mucus-producing"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Extra watery mucus can flow OUT of your nose.",
        "keywords": [
          "watery"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "That's COLD-INDUCED RHINITIS!",
        "keywords": [
          "That's",
          "COLD-INDUCED"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Step outside into freezing air and your nose instantly starts running—even when you aren't sick!",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ImmuneSystem",
        "#ScienceExplained"
      ],
      "altHook": "A cold-weather runny nose usually isn't a cold—it's your built-in air heater."
    }
  },
  {
    "episodeId": "ep020_joint_cracking",
    "title": "Why Do Your Joints Make Popping Sounds?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP020 - Why Do Your Joints Make Popping Sounds/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY DO YOUR JOINTS MAKE POPPING SOUNDS?",
        "keywords": [
          "JOINTS",
          "POPPING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your joints contain LUBRICATING FLUID.",
        "keywords": [
          "joints",
          "contain"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Movement can change pressure inside the JOINT.",
        "keywords": [
          "Movement",
          "change"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Some pops involve GAS CAVITY FORMATION.",
        "keywords": [
          "involve",
          "CAVITY"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Other sounds come from TENDONS or LIGAMENTS.",
        "keywords": [
          "sounds",
          "TENDONS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "Joint sounds DON'T ALWAYS mean DAMAGE!",
        "keywords": [
          "sounds",
          "ALWAYS"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever wondered what actually makes that popping sound when you move a joint?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Biomechanics",
        "#EarAnatomy"
      ],
      "altHook": "That popping sound in your knuckles isn't your bones cracking."
    }
  },
  {
    "episodeId": "ep021_sunburn_skin",
    "title": "Why Does Your Skin Turn Red After Sun Exposure?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP021 - Why Does Your Skin Turn Red After Sun Exposure/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "Why does your skin turn red after sunlight?",
        "keywords": [
          "sunlight"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Ultraviolet rays can damage skin cells.",
        "keywords": [
          "Ultraviolet",
          "damage"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Your body responds with inflammation.",
        "keywords": [
          "responds",
          "inflammation"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "More blood flows near the skin's surface.",
        "keywords": [
          "skin's",
          "surface"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Your skin begins repairing the damage.",
        "keywords": [
          "begins",
          "repairing"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "But UV damage can still remain.",
        "keywords": [
          "damage",
          "remain"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Why does your skin turn red after time in the sun?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#SkinScience",
        "#ScienceFacts"
      ],
      "altHook": "That sunburn redness isn't heat—it's your immune system rushing blood to your skin."
    }
  },
  {
    "episodeId": "ep022_goosebumps_cold",
    "title": "Why Do We Shiver When We're Cold?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP022 - Why Do We Shiver When We're Cold/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "Why does your body shake when you're cold?",
        "keywords": [
          "you're"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your body detects a drop in temperature.",
        "keywords": [
          "detects",
          "temperature"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Your brain activates its temperature controls.",
        "keywords": [
          "activates",
          "temperature"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Your muscles contract rapidly.",
        "keywords": [
          "muscles",
          "contract"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "These movements help generate heat.",
        "keywords": [
          "movements",
          "generate"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "It's your body's built-in heating response.",
        "keywords": [
          "body's",
          "built-in"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Why does your body shake the moment you feel freezing cold?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ScienceExplained",
        "#ScienceFacts"
      ],
      "altHook": "Shivering is your brain turning your muscles into an instant heater."
    }
  },
  {
    "episodeId": "ep023_tongue_taste",
    "title": "How Does Your Tongue Know What You're Eating?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP023 - How Does Your Tongue Know What You're Eating/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "How does your tongue recognize different tastes?",
        "keywords": [
          "tongue",
          "recognize"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Food chemicals dissolve in your saliva.",
        "keywords": [
          "chemicals",
          "dissolve"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Taste buds contain specialized receptor cells.",
        "keywords": [
          "contain",
          "specialized"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "These cells send signals to your brain.",
        "keywords": [
          "signals"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Your brain interprets five basic tastes.",
        "keywords": [
          "interprets",
          "tastes"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "And that's how flavor begins!",
        "keywords": [
          "that's",
          "flavor"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "How does your tongue tell sweet from sour in a single bite?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#TasteScience",
        "#Neuroscience"
      ],
      "altHook": "Your tongue isn't a taste map—microscopic receptors decode flavor together."
    }
  },
  {
    "episodeId": "ep024_sore_muscles",
    "title": "Why Do Your Muscles Hurt After Exercise?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP024 - Why Do Your Muscles Hurt After Exercise/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "Why do your muscles hurt after exercise?",
        "keywords": [
          "muscles",
          "exercise"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Exercise places stress on your muscles.",
        "keywords": [
          "Exercise",
          "places"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Some workouts create microscopic muscle damage.",
        "keywords": [
          "workouts",
          "create"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Your body responds with inflammation.",
        "keywords": [
          "responds",
          "inflammation"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "The soreness may appear hours later.",
        "keywords": [
          "soreness",
          "appear"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "That's delayed-onset muscle soreness.",
        "keywords": [
          "That's",
          "delayed-onset"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever finish a tough workout and feel fine—until stairs hurt the next day?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Biomechanics",
        "#PsychologyFacts"
      ],
      "altHook": "That next-day muscle soreness isn't lactic acid—it's delayed tissue repair."
    }
  },
  {
    "episodeId": "ep025_why_we_get_sleepy",
    "title": "Why Do You Get Sleepy at Night?",
    "status": "APPROVED",
    "durationSec": 35,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP025 - Why Do You Get Sleepy at Night/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "Why do you get sleepy when night arrives?",
        "keywords": [
          "sleepy",
          "arrives"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:12",
        "sceneTitle": "Scene 2",
        "subtitle": "Your brain follows an internal body clock.",
        "keywords": [
          "follows",
          "internal"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:12–00:18",
        "sceneTitle": "Scene 3",
        "subtitle": "Darkness helps signal that nighttime has arrived.",
        "keywords": [
          "Darkness",
          "signal"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:18–00:23",
        "sceneTitle": "Scene 4",
        "subtitle": "Melatonin helps prepare your body for sleep.",
        "keywords": [
          "Melatonin",
          "prepare"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:23–00:29",
        "sceneTitle": "Scene 5",
        "subtitle": "Sleep pressure also builds while you're awake.",
        "keywords": [
          "pressure",
          "builds"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_06",
        "timeRange": "00:29–00:35",
        "sceneTitle": "Scene 6",
        "subtitle": "Together, they help regulate your sleep.",
        "keywords": [
          "Together",
          "regulate"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Why do your eyelids suddenly feel heavy as soon as night arrives?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#SleepScience",
        "#Neuroscience"
      ],
      "altHook": "Melatonin isn't a sleep switch—two hidden body systems guide your sleep."
    }
  },
  {
    "episodeId": "ep026_pushup_biomechanics",
    "title": "What Happens Inside Your Body During a Push-Up?",
    "status": "APPROVED",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP026 - What Happens Inside Your Body During a Push-Up/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1a5YhM7Bjue3vJ4DDX5rEOLb28uLYJQ_N",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:04",
        "sceneTitle": "Scene 1",
        "subtitle": "Every push-up locks your entire body into a living lever.",
        "keywords": [
          "push-up",
          "entire"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:04–00:09",
        "sceneTitle": "Scene 2",
        "subtitle": "Planted hands, straight spine, and braced core align the load.",
        "keywords": [
          "Planted",
          "straight"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:09–00:13",
        "sceneTitle": "Scene 3",
        "subtitle": "Pectorals, deltoids, and triceps ignite as you lower down.",
        "keywords": [
          "Pectorals",
          "deltoids"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:13–00:18",
        "sceneTitle": "Scene 4",
        "subtitle": "Inside each fiber, sarcomeres shorten to drive explosive lift.",
        "keywords": [
          "Inside",
          "sarcomeres"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:18–00:22",
        "sceneTitle": "Scene 5",
        "subtitle": "One fluid rep trains chest, arms, and core together.",
        "keywords": [
          "trains",
          "together"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "One push-up turns your entire body into a living machine.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#HumanAnatomy",
        "#Biomechanics"
      ],
      "altHook": "What really happens inside your muscles during a single push-up?"
    }
  },
  {
    "episodeId": "ep027_how_heart_pumps_blood",
    "title": "How Does Your Heart Pump Blood?",
    "status": "APPROVED",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP027 - How Does Your Heart Pump Blood/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1nUm7cNOZiVNSYappP54DBEHP8aUz7PRZ",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:04",
        "sceneTitle": "Scene 1",
        "subtitle": "Your heart beats 100,000 times a day without resting.",
        "keywords": [
          "100000",
          "without"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:04–00:09",
        "sceneTitle": "Scene 2",
        "subtitle": "Vena cava, pulmonary trunk, and aorta move blood nonstop.",
        "keywords": [
          "pulmonary",
          "nonstop"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:09–00:13",
        "sceneTitle": "Scene 3",
        "subtitle": "Right side pumps to lungs; left side powers the whole body.",
        "keywords": [
          "powers"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:13–00:18",
        "sceneTitle": "Scene 4",
        "subtitle": "Fibrous valves snap shut each beat to prevent backflow.",
        "keywords": [
          "Fibrous",
          "valves"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:18–00:22",
        "sceneTitle": "Scene 5",
        "subtitle": "Two pumps, one rhythm, fueling every living cell.",
        "keywords": [
          "rhythm",
          "fueling"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Your heart beats 100,000 times a day without ever resting.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#HeartHealth",
        "#RespiratorySystem"
      ],
      "altHook": "How does one fist-sized muscle power your entire body?"
    }
  },
  {
    "episodeId": "ep028_skin_injury_immune_response",
    "title": "What Happens When Your Skin Gets Injured?",
    "status": "APPROVED",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP028 - What Happens When Your Skin Gets Injured/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1adg44tbT1VFFHD9_I_RPf2Qd6vw4qFAa",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:04",
        "sceneTitle": "Scene 1",
        "subtitle": "A tiny skin scrape triggers an instant defense cascade.",
        "keywords": [
          "scrape",
          "triggers"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:04–00:09",
        "sceneTitle": "Scene 2",
        "subtitle": "Beneath the epidermis, dermal capillaries rupture wide open.",
        "keywords": [
          "Beneath",
          "epidermis"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:09–00:13",
        "sceneTitle": "Scene 3",
        "subtitle": "Platelets and fibrin strands weave a rapid protective seal.",
        "keywords": [
          "Platelets",
          "fibrin"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:13–00:18",
        "sceneTitle": "Scene 4",
        "subtitle": "Macrophages and antibodies hunt down invading bacteria.",
        "keywords": [
          "Macrophages",
          "antibodies"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:18–00:22",
        "sceneTitle": "Scene 5",
        "subtitle": "Beneath the scab, fresh skin cells rebuild the barrier.",
        "keywords": [
          "Beneath",
          "rebuild"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "One tiny skin scrape sparks an instant microscopic rescue mission.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ImmuneSystem",
        "#Microbiology"
      ],
      "altHook": "What wakes up beneath your skin seconds after injury?"
    }
  },
  {
    "episodeId": "ep029_how_brain_sends_signals",
    "title": "How Does Your Brain Send Signals?",
    "status": "APPROVED",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP029 - How Does Your Brain Send Signals/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1Xv1OYjJSaYhpOklGQZGjLk0ANLcbVpPl",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:04",
        "sceneTitle": "Scene 1",
        "subtitle": "Every thought begins as a rapid electrochemical wave.",
        "keywords": [
          "thought",
          "begins"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:04–00:09",
        "sceneTitle": "Scene 2",
        "subtitle": "Folded gyri pack 86 billion neurons into one dense network.",
        "keywords": [
          "Folded",
          "billion"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:09–00:13",
        "sceneTitle": "Scene 3",
        "subtitle": "Signals leap from node to node along insulated myelin.",
        "keywords": [
          "Signals",
          "insulated"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:13–00:18",
        "sceneTitle": "Scene 4",
        "subtitle": "Vesicles release neurotransmitters across the tiny cleft.",
        "keywords": [
          "Vesicles",
          "release"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:18–00:22",
        "sceneTitle": "Scene 5",
        "subtitle": "Trillions of synapses link chemistry into human thought.",
        "keywords": [
          "Trillions",
          "synapses"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "How does a single thought race through your brain?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Neuroscience",
        "#ScienceExplained"
      ],
      "altHook": "Not lightning—here is how brain signals really travel."
    }
  },
  {
    "episodeId": "ep030_how_lungs_breathe",
    "title": "What Happens Inside Your Lungs When You Breathe?",
    "status": "APPROVED",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP030 - What Happens Inside Your Lungs When You Breathe/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1pxwgCkyepcNlOcDW1VO7frSv5mlFB5ur",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive archived (Video + ZIP)",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:04",
        "sceneTitle": "Scene 1",
        "subtitle": "Every quiet breath pulls fresh oxygen deep into your chest.",
        "keywords": [
          "breath",
          "oxygen"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:04–00:09",
        "sceneTitle": "Scene 2",
        "subtitle": "Your diaphragm flattens down so spongy lungs can expand.",
        "keywords": [
          "diaphragm",
          "flattens"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:09–00:13",
        "sceneTitle": "Scene 3",
        "subtitle": "Air divides from trachea to bronchi to tiny bronchioles.",
        "keywords": [
          "divides",
          "trachea"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:13–00:18",
        "sceneTitle": "Scene 4",
        "subtitle": "O2 enters blood cells while CO2 leaves with every breath.",
        "keywords": [
          "enters",
          "leaves"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_05",
        "timeRange": "00:18–00:22",
        "sceneTitle": "Scene 5",
        "subtitle": "Millions of alveoli keep your blood bright and alive.",
        "keywords": [
          "Millions",
          "alveoli"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Every quiet breath sends air deep through a hidden tree.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#RespiratorySystem",
        "#HeartHealth"
      ],
      "altHook": "What happens inside your lungs with every single breath?"
    }
  },
  {
    "episodeId": "ep031_funny_bone",
    "title": "Why Does Hitting Your Funny Bone Feel Like an Electric Shock?",
    "status": "PENDING_REVIEW",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP031 - Why Does Hitting Your Funny Bone Feel Like an Electric Shock/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive backup verified",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "OUCH! MY FUNNY BONE!",
        "keywords": [
          "OUCH"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:11",
        "sceneTitle": "Scene 2",
        "subtitle": "Meet the ulnar nerve!",
        "keywords": [
          "Meet"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:11–00:16",
        "sceneTitle": "Scene 3",
        "subtitle": "That's why it feels like a shock!",
        "keywords": [
          "That's"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:16–00:22",
        "sceneTitle": "Scene 4",
        "subtitle": "Funny bone? It's a nerve!",
        "keywords": [
          "Funny"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "That electric zap in your elbow isn't even a bone—meet the exposed nerve hiding right behind it.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#Biomechanics",
        "#Neuroscience"
      ],
      "altHook": "Why one tiny elbow bump feels like an instant electric shock."
    }
  },
  {
    "episodeId": "ep032_spicy_mouth",
    "title": "Why Does Spicy Food Feel Like Fire?",
    "status": "PENDING_REVIEW",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP032 - Why Does Spicy Food Feel Like Fire/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive backup verified",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "YOU SAID IT WASN'T SPICY!",
        "keywords": [
          "WASN'T"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:11",
        "sceneTitle": "Scene 2",
        "subtitle": "Chili contains capsaicin.",
        "keywords": [
          "contains",
          "capsaicin"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:11–00:16",
        "sceneTitle": "Scene 3",
        "subtitle": "It activates heat-sensitive receptors!",
        "keywords": [
          "activates",
          "heat-sensitive"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:16–00:22",
        "sceneTitle": "Scene 4",
        "subtitle": "Feels hot, even without fire!",
        "keywords": [
          "without"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Spicy food isn't actually burning your tongue—a sneaky chili molecule is tricking your heat sensors.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ScienceExplained",
        "#TasteScience"
      ],
      "altHook": "Why spicy noodles feel like fire without actually burning you."
    }
  },
  {
    "episodeId": "ep033_stomach_drop",
    "title": "Why Does Your Stomach Drop on a Roller Coaster?",
    "status": "PENDING_REVIEW",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP033 - Why Does Your Stomach Drop on a Roller Coaster/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive backup verified",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WAIT... HERE WE GO!",
        "keywords": [
          "WAIT"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:11",
        "sceneTitle": "Scene 2",
        "subtitle": "Why does your stomach feel weird?",
        "keywords": [
          "stomach"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:11–00:16",
        "sceneTitle": "Scene 3",
        "subtitle": "Your body senses sudden motion!",
        "keywords": [
          "senses",
          "sudden"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:16–00:22",
        "sceneTitle": "Scene 4",
        "subtitle": "I thought my stomach stayed behind!",
        "keywords": [
          "thought",
          "stomach"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Your stomach doesn't actually float away on a roller coaster—your balance sensors are reacting to sudden motion.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#DigestiveSystem",
        "#ScienceFacts"
      ],
      "altHook": "Why your stomach feels weightless during a roller coaster drop."
    }
  },
  {
    "episodeId": "ep034_laughing_tears",
    "title": "Why Do You Cry When You Laugh?",
    "status": "PENDING_REVIEW",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP034 - Why Do You Cry When You Laugh/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive backup verified",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "I'M JUST LAUGHING!",
        "keywords": [
          "LAUGHING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:11",
        "sceneTitle": "Scene 2",
        "subtitle": "Then why am I crying?!",
        "keywords": [
          "crying"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:11–00:16",
        "sceneTitle": "Scene 3",
        "subtitle": "Your eyelids can affect tear drainage.",
        "keywords": [
          "eyelids",
          "affect"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:16–00:22",
        "sceneTitle": "Scene 4",
        "subtitle": "Laughing so hard, I'm leaking!",
        "keywords": [
          "Laughing",
          "leaking"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Ever laughed so hard you started crying—even when you're totally happy?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#EyeAnatomy",
        "#ScienceFacts"
      ],
      "altHook": "Why laughing hard can make happy tears spill over."
    }
  },
  {
    "episodeId": "ep035_loud_chewing",
    "title": "Why Does Chewing Sound So Loud with Earplugs?",
    "status": "PENDING_REVIEW",
    "durationSec": 22,
    "renderMode": "pure_pixel_only",
    "voiceoverAllowed": false,
    "audioSummary": "Retro score + DSP SFX · Zero Voiceover",
    "outputPath": "Pixel Productions/EP035 - Why Does Chewing Sound So Loud with Earplugs/final.mp4",
    "gdriveBackedUp": true,
    "gdriveUrl": "https://drive.google.com/drive/folders/1v1naRjCd5oK2jwHypDaEr8vltx8AAb7Z",
    "sourceBackupZip": "source-backup.zip",
    "backupNotes": "Drive backup verified",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "00:00–00:06",
        "sceneTitle": "Scene 1",
        "subtitle": "WHY IS MY CHEWING SO LOUD?!",
        "keywords": [
          "CHEWING"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_02",
        "timeRange": "00:06–00:11",
        "sceneTitle": "Scene 2",
        "subtitle": "Your earplugs change the sound!",
        "keywords": [
          "earplugs",
          "change"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_03",
        "timeRange": "00:11–00:16",
        "sceneTitle": "Scene 3",
        "subtitle": "That's the occlusion effect!",
        "keywords": [
          "That's",
          "occlusion"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      },
      {
        "id": "scene_04",
        "timeRange": "00:16–00:22",
        "sceneTitle": "Scene 4",
        "subtitle": "CRUNCH BOSS BATTLE!",
        "keywords": [
          "CRUNCH",
          "BATTLE"
        ],
        "sfxCue": "Synchronized retro DSP SFX (no voiceover)",
        "visualFocus": "100% code-authored pure-pixel animation (270×480 -> 1080×1920)"
      }
    ],
    "fbCopy": {
      "hookCaption": "Put in earplugs and one tiny chip suddenly sounds like a final boss battle—here's why.",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ScienceFacts",
        "#HowItWorks"
      ],
      "altHook": "Why wearing earplugs turns quiet chewing into a loud boss battle."
    }
  }
];

export const PIXEL_CORTEX_ASSETS: PixelCortexAsset[] = [
  {
    "assetId": "BODY-HUMAN-001",
    "name": "Human Body Master Reference",
    "system": "full_body",
    "category": "character",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "BODY-HUMAN-INTERNAL-001",
    "name": "Human Body Internal Anatomy Overlays",
    "system": "full_body",
    "category": "anatomy",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "BODY-HEAD-001",
    "name": "Head",
    "system": "head",
    "category": "body_part",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "BODY-TORSO-001",
    "name": "Torso",
    "system": "torso",
    "category": "body_part",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "BODY-ARM-001",
    "name": "Upper Limb (Arm)",
    "system": "upper_limb",
    "category": "body_part",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "BODY-LEG-001",
    "name": "Lower Limb (Leg)",
    "system": "lower_limb",
    "category": "body_part",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "BODY-KNEE-001",
    "name": "Knee & Patella",
    "system": "skeletal",
    "category": "body_part",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "ANAT-SKIN-001",
    "name": "Skin & Wound Cross-Section",
    "system": "integumentary",
    "category": "anatomy",
    "accuracyTier": "accurate",
    "approvalStatus": "draft"
  },
  {
    "assetId": "ANAT-CAPILLARY-001",
    "name": "Capillary Vessel Segment",
    "system": "circulatory",
    "category": "anatomy",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "CELL-RBC-001",
    "name": "Red Blood Cell",
    "system": "blood",
    "category": "cell",
    "accuracyTier": "accurate",
    "approvalStatus": "draft"
  },
  {
    "assetId": "CELL-WBC-001",
    "name": "White Blood Cell (Neutrophil)",
    "system": "immune",
    "category": "cell",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "CELL-PLATELET-001",
    "name": "Platelet",
    "system": "blood",
    "category": "cell",
    "accuracyTier": "accurate",
    "approvalStatus": "draft"
  },
  {
    "assetId": "CELL-KERATINOCYTE-001",
    "name": "Skin Cell (Keratinocyte)",
    "system": "integumentary",
    "category": "cell",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  },
  {
    "assetId": "CELL-FIBRIN-001",
    "name": "Fibrin Mesh & Strands",
    "system": "blood",
    "category": "process",
    "accuracyTier": "simplified_educational",
    "approvalStatus": "draft"
  }
];
