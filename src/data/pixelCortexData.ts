export interface PixelCortexBeat {
  id: string;
  timeRange: string;
  sceneTitle: string;
  subtitle: string;
  keywords: string[];
  sfxCue: string;
  visualFocus: string;
  imagePrompt?: string;
  videoPrompt?: string;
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

export type PixelCortexRenderMode = "pure_pixel_only" | "omni_flash_8bit";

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
  category?: string;
  status: PixelCortexEpisodeStatus;
  durationSec: number;
  renderMode: PixelCortexRenderMode;
  voiceoverAllowed: boolean;
  audioSummary: string;
  visualIdentityRef?: string;
  audioIdentityRef?: string;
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
  engine: "PIXEL ENGINE v2 (Google Omni Flash 8-Bit · 3x10s)",
  language: "English (8-Bit BGM + Locked VO / Optional --no-vo)",
  resolution: "1080x1920 @ 30 FPS (30s · 9:16)",
  voiceoverAllowed: true as const,
} as const;

export const PIXEL_CORTEX_EPISODES: PixelCortexEpisode[] = [
  {
    "episodeId": "ep001_scraped_knee",
    "title": "What Happens Inside Your Body When You Get a Scraped Knee?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "What really happens 1 second after you scrape your knee?"
    }
  },
  {
    "episodeId": "ep002_wrinkled_fingers",
    "title": "Why Do Your Fingers Wrinkle in Water?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your fingers don't wrinkle because they soak up water."
    }
  },
  {
    "episodeId": "ep003_brain_freeze",
    "title": "Why Does Eating Ice Cream Give You Brain Freeze?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your brain isn't actually freezing when you eat ice cream."
    }
  },
  {
    "episodeId": "ep004_goosebumps",
    "title": "Why Do We Get Goosebumps?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#TechHistory"
      ],
      "altHook": "Tiny muscles under your skin cause every goosebump."
    }
  },
  {
    "episodeId": "ep005_eyelid_twitch",
    "title": "Why Does Your Eyelid Twitch?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your eyeball isn't twitching—this tiny muscle around it is."
    }
  },
  {
    "episodeId": "ep006_why_do_we_get_hiccups",
    "title": "Why Do We Get Hiccups?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your lungs aren't what makes the hiccup sound."
    }
  },
  {
    "episodeId": "ep007_pins_and_needles",
    "title": "Why Do You Get Pins and Needles?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Your leg didn't actually fall asleep—your nerves did this."
    }
  },
  {
    "episodeId": "ep008_seeing_stars",
    "title": "Why Do You See Spots After Looking at a Bright Light?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Those glowing spots aren't floating in the room—your eye is adjusting."
    }
  },
  {
    "episodeId": "ep009_muscle_cramps",
    "title": "Why Do Your Muscles Suddenly Cramp?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your calf isn't tearing during a cramp—this is happening instead."
    }
  },
  {
    "episodeId": "ep010_sneeze_reflex",
    "title": "Why Can't You Stop a Sneeze?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Once your nose sends this signal, you can't stop the sneeze."
    }
  },
  {
    "episodeId": "ep011_stomach_growling",
    "title": "Why Does Your Stomach Make Strange Noises?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your stomach growling doesn't always mean you're hungry."
    }
  },
  {
    "episodeId": "ep012_onion_tears",
    "title": "Why Do Onions Make You Cry?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "It's not the smell of onions making you cry—this reaction is."
    }
  },
  {
    "episodeId": "ep013_standing_dizziness",
    "title": "Why Do You Feel Dizzy When You Stand Up Too Fast?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "That dizzy head rush when you stand up has a real medical name."
    }
  },
  {
    "episodeId": "ep014_why_we_yawn",
    "title": "Why Can't You Stop Yourself From Yawning?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Try watching this whole clip without yawning once."
    }
  },
  {
    "episodeId": "ep015_running_side_stitch",
    "title": "Why Does Your Side Hurt When You Run?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "That sharp pain in your side when running has a scientific name."
    }
  },
  {
    "episodeId": "ep016_heart_racing_fear",
    "title": "Why Does Your Heart Race When You're Scared?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your brain doesn't release adrenaline—here's where it actually comes from."
    }
  },
  {
    "episodeId": "ep017_automatic_blinking",
    "title": "Why Do You Blink Without Thinking?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Every time you blink, your eyelids spread a microscopic shield across your cornea."
    }
  },
  {
    "episodeId": "ep018_ears_popping",
    "title": "Why Do Your Ears Pop on an Airplane?",
    "category": "Human Body & Anatomy",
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
        "#PhysicsFacts",
        "#Aerospace"
      ],
      "altHook": "Your eardrum isn't popping from sound—a hidden pressure tube just opened."
    }
  },
  {
    "episodeId": "ep019_cold_weather_runny_nose",
    "title": "Why Does Your Nose Run When It's Cold?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "A cold-weather runny nose usually isn't a cold—it's your built-in air heater."
    }
  },
  {
    "episodeId": "ep020_joint_cracking",
    "title": "Why Do Your Joints Make Popping Sounds?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "That popping sound in your knuckles isn't your bones cracking."
    }
  },
  {
    "episodeId": "ep021_sunburn_skin",
    "title": "Why Does Your Skin Turn Red After Sun Exposure?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "That sunburn redness isn't heat—it's your immune system rushing blood to your skin."
    }
  },
  {
    "episodeId": "ep022_goosebumps_cold",
    "title": "Why Do We Shiver When We're Cold?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Shivering is your brain turning your muscles into an instant heater."
    }
  },
  {
    "episodeId": "ep023_tongue_taste",
    "title": "How Does Your Tongue Know What You're Eating?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Your tongue isn't a taste map—microscopic receptors decode flavor together."
    }
  },
  {
    "episodeId": "ep024_sore_muscles",
    "title": "Why Do Your Muscles Hurt After Exercise?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "That next-day muscle soreness isn't lactic acid—it's delayed tissue repair."
    }
  },
  {
    "episodeId": "ep025_why_we_get_sleepy",
    "title": "Why Do You Get Sleepy at Night?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Melatonin isn't a sleep switch—two hidden body systems guide your sleep."
    }
  },
  {
    "episodeId": "ep026_pushup_biomechanics",
    "title": "What Happens Inside Your Body During a Push-Up?",
    "category": "Human Body & Anatomy",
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
        "#Engineering"
      ],
      "altHook": "What really happens inside your muscles during a single push-up?"
    }
  },
  {
    "episodeId": "ep027_how_heart_pumps_blood",
    "title": "How Does Your Heart Pump Blood?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#Engineering"
      ],
      "altHook": "How does one fist-sized muscle power your entire body?"
    }
  },
  {
    "episodeId": "ep028_skin_injury_immune_response",
    "title": "What Happens When Your Skin Gets Injured?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "What wakes up beneath your skin seconds after injury?"
    }
  },
  {
    "episodeId": "ep029_how_brain_sends_signals",
    "title": "How Does Your Brain Send Signals?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Not lightning—here is how brain signals really travel."
    }
  },
  {
    "episodeId": "ep030_how_lungs_breathe",
    "title": "What Happens Inside Your Lungs When You Breathe?",
    "category": "Human Body & Anatomy",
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
        "#HumanAnatomy",
        "#NatureScience"
      ],
      "altHook": "What happens inside your lungs with every single breath?"
    }
  },
  {
    "episodeId": "ep031_funny_bone",
    "title": "Why Does Hitting Your Funny Bone Feel Like an Electric Shock?",
    "category": "Human Body & Anatomy",
    "status": "PENDING_REVIEW",
    "durationSec": 30,
    "renderMode": "omni_flash_8bit",
    "voiceoverAllowed": true,
    "audioSummary": "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
    "visualIdentityRef": "Authentic 8-bit retro video-game pixel art (NES/SNES educational cartridge style) with clearly visible chunky square pixels, crisp 1px dark navy-black outlines (#0b1021), stepped pixel shading, and consistent pixel density across all 3 scenes. Main Character (Protagonist): 8-bit stylized young adult with short messy dark-brown pixel hair (#3a261d), warm peach skin tone (#f0b68c), expressive square pixel eyes, wearing a crisp teal short-sleeve retro crewneck t-shirt (#2aa198) with white collar trim and dark slate trousers (#2b3348), exact same head-to-body 1:4.5 retro proportions across Scenes 1–3. Environment & Props: Cozy dark midnight-indigo study backdrop (#0f172a) with subtle tiled pixel laboratory grid (#1c2947) and a sturdy warm-oak pixel wooden desk (#9c6135 with #6b3f1f edge shading) on the lower-right side. Anatomical Cutaway Identity: Semi-translucent glowing 8-bit elbow cross-section showing ivory-white humerus/ulna bones (#edf2f7), warm coral-pink muscle padding (#d65a6e), and a bright electric-cyan ulnar nerve cord (#36e2f8) pulsing with vivid amber signal pixels (#ffbe2e). Fixed 10-color limited retro palette; strictly 8-bit pixel art throughout.",
    "audioIdentityRef": "Background Music: Continuous 30-second Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (C major / A minor), featuring Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion. Mood: Playful, inquisitive, rhythmic, clean, never overpowering narration or sound effects. Same unbroken soundtrack across Scenes 1, 2, and 3 (no track changes, no tempo drift, no instrument swaps). Voiceover: Single locked Male narrator throughout all 3 scenes — Warm, curious, clear, engaging science-educator tone, Neutral standard American English, Steady, crisp, conversational explainer pace (~145 WPM, exact 10-second beats). Clean studio condenser mic, dry warm midrange, consistent energy and cadence from 0s to 30s with zero speaker drift. Same speaker, gender, pitch, and vocal personality from 0:00 to 0:30.",
    "outputPath": "Pixel Productions/EP031 - Why Does Hitting Your Funny Bone Feel Like an Electric Shock?/final.mp4",
    "gdriveBackedUp": false,
    "gdriveUrl": "",
    "sourceBackupZip": "",
    "backupNotes": "Local v2 Omni Flash build — pending Drive backup",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "0:00–0:10",
        "sceneTitle": "Scene 1 — HOOK",
        "subtitle": "Ouch! Why does bumping your elbow feel like an electric shock when there is no electricity in your arm?",
        "keywords": [],
        "sfxCue": "Retro 8-bit wood knock, crisp pixel zap chime, subtle cutaway scan blip.",
        "visualFocus": "Centered 9:16 close-up 8-bit cutaway of the protagonist's teal-sleeved arm and elbow revealing ivory humerus bone and glowing cyan ulnar nerve.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 1 Hook). Protagonist from Visual Identity Reference (short messy dark-brown pixel hair #3a261d, warm peach skin #f0b68c, teal short-sleeve crewneck t-shirt #2aa198 with white collar trim, 1:4.5 retro proportions) sitting beside the warm-oak pixel wooden desk (#9c6135) against the midnight-indigo grid study background (#0f172a, #1c2947). The character leans back with their inner right elbow poised right beside the wooden desk corner, crisp 1px dark navy-black outlines, stepped pixel lighting, clearly visible square pixels, centered readable 9:16 vertical framing, clean retro pixel callout reticle near the elbow.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art educational animation (Scene 1: 0–10s HOOK) animating directly from the Scene 1 starting image. Strictly preserve the exact Visual Identity Reference (same character face, dark-brown pixel hair, teal t-shirt, proportions, warm-oak desk, midnight-indigo grid background, chunky square pixels). [0–3s] The character accidentally bumps their inner elbow sharply against the wooden desk corner; a crisp retro 8-bit amber-and-cyan pixel starburst flashes at the impact point as the character freezes wide-eyed. [3–7s] The character grabs their elbow and shakes their forearm as animated cyan-yellow pixel spark indicators ripple down toward their ring and pinky fingers. [7–10s] Smooth intentional pixel-art camera zoom moves cleanly into the inner elbow, fading a crisp glowing 8-bit anatomical cutaway window open right over the elbow joint. Audio: Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout. Single locked Male narrator (Warm, curious, clear, engaging science-educator tone, Neutral standard American English) speaks clearly: \"Ouch! Why does bumping your elbow feel like an electric shock when there is no electricity in your arm?\" Crisp 8-bit wooden knock, retro zap blip, and soft zoom-in interface chime balanced neatly under speech. Final Frame Continuity: Close-up 9:16 8-bit elbow cutaway centered cleanly showing the ivory elbow bone and bright cyan ulnar nerve ready for Scene 2."
      },
      {
        "id": "scene_02",
        "timeRange": "0:10–0:20",
        "sceneTitle": "Scene 2 — EXPLANATION",
        "subtitle": "Your funny bone is actually the ulnar nerve. With almost no padding at your elbow, bumping it fires tingling signals straight to your fingers.",
        "keywords": [],
        "sfxCue": "Soft 8-bit squeeze tick, rapid retro pulse dots, light finger-tingle sparkle chimes.",
        "visualFocus": "Glowing cyan ulnar nerve illuminating the protagonist's 8-bit ring and pinky fingers with amber tingling pixels against the midnight-indigo grid.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 2 Explanation), continuing directly from the exact final frame of Scene 1. Strictly preserve the exact Visual Identity Reference from Scene 1 (identical teal short-sleeve cuff #2aa198, warm peach forearm skin #f0b68c, midnight-indigo pixel grid backdrop #0f172a, 1px dark outlines, same chunky square pixel density). Centered 8-bit anatomical cross-section of the inner elbow showing the ivory-white humerus and ulna bones (#edf2f7), thin coral-pink tissue layer (#d65a6e), and the bright electric-cyan ulnar nerve (#36e2f8) tucked right behind the bone groove with a crisp 8-bit pixel label arrow pointing to 'ULNAR NERVE'.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art continuation (Scene 2: 10–20s EXPLANATION) animating directly from the Scene 2 starting image. Preserve identical Visual Identity Reference, limited 10-color 8-bit palette, square pixel size, elbow proportions, and midnight-indigo grid backdrop from Scene 1. [0–4s] A retro pixel pressure arrow presses the outer skin right against the bone groove, visibly pinching the bright cyan ulnar nerve against the ivory medial epicondyle bone while highlighting how thin the protective padding is. [4–8s] Bright amber 8-bit nerve impulse dots race rapidly in both directions along the cyan nerve pathway—upward toward a small glowing pixel brain icon and downward into the forearm. [8–10s] The view glides smoothly down the same forearm cutaway to the protagonist's pixel hand, lighting up specifically the ring finger and pinky finger with rhythmic amber-cyan tingling pixels. Audio: Continue the exact same Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"Your funny bone is actually the ulnar nerve. With almost no padding at your elbow, bumping it fires tingling signals straight to your fingers.\" Rhythmic 8-bit nerve-pulse ticks and soft retro signal chimes never overpowering voiceover or music. Final Frame Continuity: Hold the glowing cyan nerve tracing down into the protagonist's ring and pinky fingers, ready to pull back in Scene 3."
      },
      {
        "id": "scene_03",
        "timeRange": "0:20–0:30",
        "sceneTitle": "Scene 3 — REVEAL / TAKEAWAY",
        "subtitle": "So that weird jolt is your exposed nerve firing a false alarm—not a broken bone. Your funny bone is really a funny nerve!",
        "keywords": [],
        "sfxCue": "Soft cutaway fade chime, retro pixel chair scoot, warm 8-bit completion chord.",
        "visualFocus": "Smiling 8-bit protagonist safely seated clear of the wooden desk with crisp 'ULNAR NERVE' retro game completion badge.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 3 Reveal / Takeaway), continuing seamlessly from Scene 2's final state. Strictly preserve the exact Visual Identity Reference established in Scenes 1 and 2 (exact same protagonist with short dark-brown pixel hair #3a261d, warm peach skin #f0b68c, teal crewneck t-shirt #2aa198, same warm-oak wooden desk #9c6135, midnight-indigo tiled grid background #0f172a, identical 1px outlines and chunky square pixels). The cutaway glow fades back onto the protagonist's forearm as they shake their tingling ring and pinky fingers, while a crisp retro pixel callout badge beside the elbow reads 'ULNAR NERVE'.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art final scene (Scene 3: 20–30s REVEAL / TAKEAWAY) animating directly from the Scene 3 starting image. Strictly preserve the exact protagonist appearance, teal t-shirt, wooden desk, limited retro color palette, and square pixel density established in Scenes 1 and 2. [0–5s] The glowing cyan cutaway overlay smoothly retracts as the tingling amber pixels around the ring and pinky fingers fade away, showing the bone completely intact with a crisp green 8-bit check icon. [5–10s] The character gives the motionless wooden desk corner a humorous suspicious glare, carefully scoots their pixel chair two inches away, and smiles knowingly in a clean centered retro game ending frame. Audio: Continue the exact same Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout, resolving smoothly on a cheerful final 8-bit cadence. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"So that weird jolt is your exposed nerve firing a false alarm—not a broken bone. Your funny bone is really a funny nerve!\" Warm 8-bit achievement chime and soft wooden chair-scoot pixel sound. Final Frame Continuity: Clean centered 9:16 retro game hero frame of the smiling protagonist safely clear of the desk with crisp pixel badge 'ULNAR NERVE'."
      }
    ],
    "fbCopy": {
      "hookCaption": "Ouch!",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#ElectricalEngineering",
        "#HumanAnatomy"
      ],
      "altHook": "Why Does Hitting Your Funny Bone Feel Like an Electric Shock?"
    }
  },
  {
    "episodeId": "ep032_spicy_mouth",
    "title": "Why Does Spicy Food Feel Like Fire?",
    "category": "Human Body & Anatomy",
    "status": "PENDING_REVIEW",
    "durationSec": 30,
    "renderMode": "omni_flash_8bit",
    "voiceoverAllowed": true,
    "audioSummary": "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
    "visualIdentityRef": "Authentic 8-bit retro video-game pixel art (NES/SNES educational cartridge style) with clearly visible chunky square pixels, crisp 1px dark navy-black outlines (#0b1021), stepped pixel shading, and consistent pixel density across all 3 scenes. Main Character (Protagonist): 8-bit stylized young adult with curly black pixel hair (#1e1b24), medium-tan skin tone (#d99968), expressive pixel eyes, wearing a crisp mustard-yellow retro raglan shirt (#e5a93c) with dark navy sleeves (#233054), exact 1:4.5 retro proportions across Scenes 1–3. Hero Objects: Chunky glossy crimson-red 8-bit chili pepper (#e63946) with bright green pixel stem (#4cc970); classic white glass of pixel milk (#f8fafc) in Scene 3. Anatomical Cutaway Identity: Macro 8-bit coral-pink tongue surface (#e87a90) lined with glowing electric-cyan TRPV1 receptor gates (#36e2f8) and hexagon-shaped bright orange capsaicin molecule pixels (#ff7b29) on a deep midnight-indigo laboratory backdrop (#0f172a). Fixed 10-color limited retro palette.",
    "audioIdentityRef": "Background Music: Continuous 30-second Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (C major / A minor), featuring Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion. Mood: Playful, inquisitive, rhythmic, clean, never overpowering narration or sound effects. Same unbroken soundtrack across Scenes 1, 2, and 3 (no track changes, no tempo drift, no instrument swaps). Voiceover: Single locked Male narrator throughout all 3 scenes — Warm, curious, clear, engaging science-educator tone, Neutral standard American English, Steady, crisp, conversational explainer pace (~145 WPM, exact 10-second beats). Clean studio condenser mic, dry warm midrange, consistent energy and cadence from 0s to 30s with zero speaker drift. Same speaker, gender, pitch, and vocal personality from 0:00 to 0:30.",
    "outputPath": "Pixel Productions/EP032 - Why Does Spicy Food Feel Like Fire?/final.mp4",
    "gdriveBackedUp": false,
    "gdriveUrl": "",
    "sourceBackupZip": "",
    "backupNotes": "Local v2 Omni Flash build — pending Drive backup",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "0:00–0:10",
        "sceneTitle": "Scene 1 — HOOK",
        "subtitle": "A chili pepper is completely room temperature—so why does one bite make your mouth feel like it is actually on fire?",
        "keywords": [],
        "sfxCue": "Crisp 8-bit crunch, playful retro steam-hiss blip, macro zoom chime.",
        "visualFocus": "Macro 9:16 8-bit view of coral-pink tongue surface with closed electric-cyan TRPV1 receptor gates and drifting orange capsaicin particles.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 1 Hook). Protagonist from Visual Identity Reference (curly black pixel hair #1e1b24, medium-tan skin #d99968, mustard-yellow raglan shirt #e5a93c with dark navy sleeves #233054, 1:4.5 proportions) holding a bright crimson-red 8-bit chili pepper (#e63946, green stem #4cc970) up to take a bite against the midnight-indigo retro grid background (#0f172a). A crisp 8-bit pixel thermometer icon beside the pepper clearly shows cool room temperature (22°C), clearly visible square pixels, 1px dark outlines, centered 9:16 framing.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art educational animation (Scene 1: 0–10s HOOK) animating directly from the Scene 1 starting image. Strictly preserve the exact Visual Identity Reference (identical curly black hair, mustard-yellow raglan shirt, crimson chili pepper, cool thermometer HUD, midnight-indigo backdrop, chunky square pixels). [0–3s] The character takes a confident crunch out of the crimson pixel chili pepper while the room-temperature thermometer stays steady in cool cyan. [3–7s] Suddenly the character's cheeks flush bright red with playful retro 8-bit steam puffs and pixel flame icons popping above their head in comical surprise. [7–10s] Smooth intentional pixel zoom dives toward the character's open mouth, transitioning seamlessly into a crisp glowing 8-bit macro view of the coral-pink tongue surface. Audio: Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout. Single locked Male narrator (Warm, curious, clear, engaging science-educator tone, Neutral standard American English) speaks clearly: \"A chili pepper is completely room temperature—so why does one bite make your mouth feel like it is actually on fire?\" Crisp 8-bit veggie crunch, comical retro sizzle puff, and smooth zoom chime balanced below speech. Final Frame Continuity: Macro 9:16 8-bit view of the coral-pink tongue surface studded with closed cyan TRPV1 receptor gates ready for Scene 2."
      },
      {
        "id": "scene_02",
        "timeRange": "0:10–0:20",
        "sceneTitle": "Scene 2 — EXPLANATION",
        "subtitle": "A chemical called capsaicin locks onto your tongue's TRPV1 heat sensors, fooling your brain into thinking your mouth is burning hot!",
        "keywords": [],
        "sfxCue": "Crisp 8-bit key-click, ascending retro nerve pulses, gentle pixel alert ping.",
        "visualFocus": "Glowing open TRPV1 receptors bound by orange capsaicin keys with flashing 8-bit brain heat alert and normal 37°C tongue badge.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 2 Explanation), continuing directly from Scene 1's final macro tongue view. Strictly preserve the exact Visual Identity Reference established in Scene 1 (identical coral-pink pixel tongue surface #e87a90, electric-cyan TRPV1 receptor gates #36e2f8, bright orange hexagonal capsaicin pixel molecules #ff7b29, midnight-indigo backdrop #0f172a, 1px dark outlines, same square pixel density). Orange capsaicin key-shaped pixel molecules float just above three closed cyan TRPV1 gates labeled 'TRPV1' with a crisp pixel arrow pointing into the lock.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art continuation (Scene 2: 10–20s EXPLANATION) animating directly from the Scene 2 starting image. Strictly preserve identical tongue texture, cyan TRPV1 gate geometry, orange capsaicin molecules, limited 10-color 8-bit palette, and square pixel density from Scene 1. [0–4s] Bright orange hexagonal capsaicin molecules snap cleanly like pixel keys into the cyan TRPV1 receptor locks; the gates pop open and switch to glowing amber-red with a retro '43°C HEAT!' pixel indicator. [4–8s] Rapid electric-amber signal pulses zip upward along a glowing pixel nerve line into a stylized 8-bit brain icon at the top of the frame, triggering a flashing retro 'HEAT ALERT' pixel icon. [8–10s] A small split comparison pixel badge shows the tongue temperature is still completely normal (37°C) with zero real tissue damage while the brain alarm blinks. Audio: Continue the exact same Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"A chemical called capsaicin locks onto your tongue's TRPV1 heat sensors, fooling your brain into thinking your mouth is burning hot!\" Satisfying 8-bit lock-click SFX, rising retro signal pulses, and soft pixel alarm beep balanced cleanly under speech. Final Frame Continuity: Hold the glowing TRPV1 receptors locked open with orange capsaicin keys and flashing brain alert ready for Scene 3."
      },
      {
        "id": "scene_03",
        "timeRange": "0:20–0:30",
        "sceneTitle": "Scene 3 — REVEAL / TAKEAWAY",
        "subtitle": "There is no real burn—just a clever chemical illusion! And because capsaicin sticks to fats, cold milk cools the fire way faster than water.",
        "keywords": [],
        "sfxCue": "Retro pixel gulp, sparkling cool-down chime, warm 8-bit completion chord.",
        "visualFocus": "Smiling relieved 8-bit protagonist holding pixel milk glass with cool cyan sparkles and crisp 'TRPV1 COOLED!' retro badge.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 3 Reveal / Takeaway), continuing seamlessly from Scene 2's final state. Strictly preserve the exact Visual Identity Reference from Scenes 1 and 2 (exact same protagonist with curly black pixel hair #1e1b24, medium-tan skin #d99968, mustard-yellow raglan shirt #e5a93c with dark navy sleeves #233054, midnight-indigo pixel grid background #0f172a, identical square pixels and 1px outlines). The protagonist fans their mouth beside a crisp 8-bit mini-diagram bubble showing white milk-protein pixel blobs lifting orange capsaicin keys off cyan TRPV1 receptors, holding a cold glass of white pixel milk (#f8fafc).",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art final scene (Scene 3: 20–30s REVEAL / TAKEAWAY) animating directly from the Scene 3 starting image. Strictly preserve the exact protagonist appearance, mustard-yellow raglan shirt, white pixel milk glass, limited 10-color palette, and square pixel density established in Scenes 1 and 2. [0–5s] The character takes a refreshing sip of the pixel milk; inside the crisp 8-bit cutaway bubble, white casein milk droplets wrap around the orange capsaicin keys and lift them cleanly off the cyan TRPV1 gates, snapping the gates shut. [5–10s] The retro red flame icons vanish in cool blue pixel sparkles as the protagonist sighs in relief and gives a cheerful pixel thumbs-up with a clean 'CHEMICAL ILLUSION!' retro badge. Audio: Continue the exact same Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout, resolving cleanly on a satisfying 8-bit final chord. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"There is no real burn—just a clever chemical illusion! And because capsaicin sticks to fats, cold milk cools the fire way faster than water.\" Refreshing retro gulp sound, sparkling cool-down chime, and warm victory arpeggio. Final Frame Continuity: Clean centered 9:16 hero frame of the relieved smiling protagonist holding the pixel milk glass with crisp 'TRPV1 COOLED!' retro badge."
      }
    ],
    "fbCopy": {
      "hookCaption": "A chili pepper is completely room temperature—so why does one bite make your mouth feel like it is actually on fire?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Why Does Spicy Food Feel Like Fire?"
    }
  },
  {
    "episodeId": "ep033_stomach_drop",
    "title": "Why Does Your Stomach Drop on a Roller Coaster?",
    "category": "Science & Physics",
    "status": "PENDING_REVIEW",
    "durationSec": 30,
    "renderMode": "omni_flash_8bit",
    "voiceoverAllowed": true,
    "audioSummary": "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
    "visualIdentityRef": "Authentic 8-bit retro video-game pixel art (NES/SNES educational cartridge style) with clearly visible chunky square pixels, crisp 1px dark navy-black outlines (#0b1021), stepped pixel shading, and consistent pixel density across all 3 scenes. Main Character (Protagonist): 8-bit stylized rider with windswept auburn pixel hair (#b54d2b), light-warm skin (#f3c19d), wearing a bright cobalt-blue zip hoodie (#2d7ff9) with white drawstrings and dark charcoal pants (#232938), seated in the front car of a sleek crimson-and-yellow 8-bit roller coaster train (#e63946 / #ffbe2e) with a steel lap bar (#94a3b8). Environment: Crisp twilight pixel sky (#111936 fading to #243b6b in stepped dithered bands) with chunky pixel steel coaster track (#8ea2bd) and glowing amusement park pixel lights far below. Cutaway Identity: Translucent glowing cyan torso overlay (#36e2f8) showing a stylized coral-pink 8-bit stomach (#e87a90) suspended by subtle golden mesentery tether pixels (#ffbe2e) plus a vertical retro 'G-FORCE' pixel meter on the left HUD. Fixed 10-color limited retro palette.",
    "audioIdentityRef": "Background Music: Continuous 30-second Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (G major), featuring Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm. Mood: Awe-inspiring, bright, exploratory, smooth continuous progression. Same unbroken soundtrack across Scenes 1, 2, and 3 (no track changes, no tempo drift, no instrument swaps). Voiceover: Single locked Male narrator throughout all 3 scenes — Warm, curious, clear, engaging science-educator tone, Neutral standard American English, Steady, crisp, conversational explainer pace (~145 WPM, exact 10-second beats). Clean studio condenser mic, dry warm midrange, consistent energy and cadence from 0s to 30s with zero speaker drift. Same speaker, gender, pitch, and vocal personality from 0:00 to 0:30.",
    "outputPath": "Pixel Productions/EP033 - Why Does Your Stomach Drop on a Roller Coaster?/final.mp4",
    "gdriveBackedUp": false,
    "gdriveUrl": "",
    "sourceBackupZip": "",
    "backupNotes": "Local v2 Omni Flash build — pending Drive backup",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "0:00–0:10",
        "sceneTitle": "Scene 1 — HOOK",
        "subtitle": "Right at the peak of a roller coaster, why does it suddenly feel like your stomach leaps straight into your throat?",
        "keywords": [],
        "sfxCue": "Retro 8-bit chain click-clack, crisp air-whoosh sweep, HUD scan chime.",
        "visualFocus": "Centered 9:16 8-bit torso cutaway of the rider in the descending crimson coaster car showing the coral-pink stomach and low '0.2 G' HUD meter.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 1 Hook). Protagonist from Visual Identity Reference (windswept auburn pixel hair #b54d2b, cobalt-blue zip hoodie #2d7ff9) seated in the front crimson-and-yellow 8-bit roller coaster car (#e63946 / #ffbe2e) perched right at the very crest of a steep steel pixel track (#8ea2bd) against a dithered twilight pixel sky (#111936, #243b6b). A crisp left-side retro HUD meter reads '1.0 G' in bright green, clearly visible square pixels, 1px dark outlines, dramatic vertical 9:16 framing showing the steep drop ahead.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art educational animation (Scene 1: 0–10s HOOK) animating directly from the Scene 1 starting image. Strictly preserve the exact Visual Identity Reference (identical auburn-haired rider in cobalt-blue hoodie, crimson-and-yellow coaster car, twilight dithered sky, left-side G-force HUD, chunky square pixels). [0–3s] The coaster car clicks slowly over the top crest with tense anticipation as the rider's hands grip the steel lap bar and the HUD holds steady at '1.0 G'. [3–7s] The car tips sharply over the edge and plunges downward; pixel wind streaks whip upward, the rider's auburn hair lifts straight up, and the G-force meter plunges swiftly toward '0.2 G'. [7–10s] Smooth intentional pixel zoom centers on the rider's torso as a glowing cyan 8-bit anatomical cutaway window opens cleanly over the cobalt-blue hoodie. Audio: Continuous unbroken Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm), identical melody, instruments, tempo, and balanced volume throughout. Single locked Male narrator (Warm, curious, clear, engaging science-educator tone, Neutral standard American English) speaks clearly: \"Right at the peak of a roller coaster, why does it suddenly feel like your stomach leaps straight into your throat?\" Classic 8-bit coaster chain-clack stopping at the top, followed by crisp retro rushing-wind whoosh balanced below speech. Final Frame Continuity: Centered 9:16 8-bit torso cutaway inside the descending coaster car showing the coral-pink stomach and low G-force meter ready for Scene 2."
      },
      {
        "id": "scene_02",
        "timeRange": "0:10–0:20",
        "sceneTitle": "Scene 2 — EXPLANATION",
        "subtitle": "As you fall nearly as fast as gravity, your seat stops pushing up on you—so your loosely tethered organs briefly float slightly upward!",
        "keywords": [],
        "sfxCue": "Weightless 8-bit shimmer blip, soft pixel tether-sensor pings, subtle wind rush.",
        "visualFocus": "Slightly lifted coral-pink 8-bit stomach with glowing cyan sensor signals and '0.2 G' meter as the coaster approaches the bottom pull-out curve.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 2 Explanation), continuing directly from Scene 1's torso cutaway. Strictly preserve the exact Visual Identity Reference from Scene 1 (identical cobalt-blue hoodie outline #2d7ff9, crimson coaster seat #e63946, twilight pixel wind backdrop #111936, translucent cyan cutaway #36e2f8, coral-pink 8-bit stomach #e87a90 with golden mesentery tether pixels #ffbe2e, left-side '0.2 G' pixel meter, exact chunky square pixels). Crisp 8-bit pixel force arrows compare the downward gravity arrow against the vanished upward seat-support arrow.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art continuation (Scene 2: 10–20s EXPLANATION) animating directly from the Scene 2 starting image. Strictly preserve identical coaster seat, cobalt-blue hoodie, coral-pink stomach geometry, golden mesentery tethers, limited 10-color palette, and square pixel density from Scene 1. [0–5s] While the seat's upward green support arrow shrinks away during the steep drop, the coral-pink pixel stomach gently lifts a few crisp pixel steps upward, tugging softly on its golden mesentery tethers. [5–10s] Bright cyan sensor dots flash along the tethers and send crisp 8-bit nerve-signal pulses upward to a small retro brain icon, labeled with a clean pixel indicator 'REDUCED APPARENT WEIGHT'. Audio: Continue the exact same Continuous unbroken Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm), identical melody, instruments, tempo, and balanced volume throughout. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"As you fall nearly as fast as gravity, your seat stops pushing up on you—so your loosely tethered organs briefly float slightly upward!\" Weightless retro floating shimmer synth blip and crisp 8-bit nerve-sensor pings balanced cleanly under voiceover. Final Frame Continuity: Hold the gently lifted stomach with glowing cyan sensor signals as the coaster nears the bottom curve ready for Scene 3."
      },
      {
        "id": "scene_03",
        "timeRange": "0:20–0:30",
        "sceneTitle": "Scene 3 — REVEAL / TAKEAWAY",
        "subtitle": "Your stomach never actually drops—it is simply feeling a split second of astronaut-style free fall before gravity settles everything right back down!",
        "keywords": [],
        "sfxCue": "Smooth retro track glide, rising G-meter chime, warm 8-bit completion chord.",
        "visualFocus": "Smiling 8-bit protagonist cheering with raised hands in the crimson coaster car under twilight pixel stars with 'MINI FREE FALL!' badge.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 3 Reveal / Takeaway), continuing seamlessly from Scene 2's final state. Strictly preserve the exact Visual Identity Reference established in Scenes 1 and 2 (identical auburn-haired protagonist in cobalt-blue hoodie #2d7ff9 inside the crimson-and-yellow coaster car #e63946 / #ffbe2e, same steel track #8ea2bd curving smoothly upward, twilight pixel sky #111936 / #243b6b, left-side G-force HUD climbing back through '1.0 G', chunky square pixels and 1px outlines). The translucent cyan cutaway settles the coral-pink stomach cleanly back into its resting spot as the car hits the smooth valley curve.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art final scene (Scene 3: 20–30s REVEAL / TAKEAWAY) animating directly from the Scene 3 starting image. Strictly preserve the exact protagonist appearance, cobalt-blue hoodie, crimson-and-yellow coaster car, limited retro palette, and square pixel density established in Scenes 1 and 2. [0–5s] As the coaster sweeps smoothly through the bottom valley and climbs the next hill, the G-force meter rises cleanly from '0.2 G' back to '1.5 G' and settles at '1.0 G'; the cutaway fades out as the stomach rests snugly back in place. [5–10s] The camera pulls slightly wide on the cheering smiling protagonist raising both pixel hands in triumph along the twilight track with a crisp golden 8-bit badge reading 'MINI FREE FALL!'. Audio: Continue the exact same Continuous unbroken Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm), identical melody, instruments, tempo, and balanced volume throughout, swelling warmly into a bright final 8-bit cadence. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"Your stomach never actually drops—it is simply feeling a split second of astronaut-style free fall before gravity settles everything right back down!\" Uplifting retro coaster glide whoosh and warm 8-bit completion arpeggio. Final Frame Continuity: Clean centered 9:16 retro game hero frame of the cheering protagonist riding smoothly with 'MINI FREE FALL!' pixel badge."
      }
    ],
    "fbCopy": {
      "hookCaption": "Right at the peak of a roller coaster, why does it suddenly feel like your stomach leaps straight into your throat?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#HumanAnatomy",
        "#PhysicsFacts"
      ],
      "altHook": "Why Does Your Stomach Drop on a Roller Coaster?"
    }
  },
  {
    "episodeId": "ep034_laughing_tears",
    "title": "Why Do You Cry When You Laugh?",
    "category": "Human Body & Anatomy",
    "status": "PENDING_REVIEW",
    "durationSec": 30,
    "renderMode": "omni_flash_8bit",
    "voiceoverAllowed": true,
    "audioSummary": "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
    "visualIdentityRef": "Authentic 8-bit retro video-game pixel art (NES/SNES educational cartridge style) with clearly visible chunky square pixels, crisp 1px dark navy-black outlines (#0b1021), stepped pixel shading, and consistent pixel density across all 3 scenes. Main Character (Protagonist): 8-bit stylized cheerful young adult with shoulder-length chestnut-brown pixel hair (#6b3e26), warm beige skin (#efc09b), round dark-rimmed pixel glasses (#1f2937) pushed slightly up when laughing, wearing a cozy emerald-green pixel sweater (#2bb673) with cream collar trim (#f5f0e1), exact 1:4.5 retro proportions across Scenes 1–3. Environment: Warm cozy retro indigo-violet living-room grid backdrop (#16142e / #25224a) with a tiny pixel speech-bubble laugh icon ('HA!'). Anatomical Cutaway Identity: Clean 8-bit side-profile cutaway of the eye socket showing the crisp white eyeball (#f8fafc), coral-red orbicularis oculi muscle ring (#e05666), golden-amber almond-shaped lacrimal gland (#ffbe2e) tucked under the outer brow, and shimmering bright-cyan pixel tear droplets (#36e2f8). Fixed 10-color limited retro palette.",
    "audioIdentityRef": "Background Music: Continuous 30-second Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (C major / A minor), featuring Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion. Mood: Playful, inquisitive, rhythmic, clean, never overpowering narration or sound effects. Same unbroken soundtrack across Scenes 1, 2, and 3 (no track changes, no tempo drift, no instrument swaps). Voiceover: Single locked Male narrator throughout all 3 scenes — Warm, curious, clear, engaging science-educator tone, Neutral standard American English, Steady, crisp, conversational explainer pace (~145 WPM, exact 10-second beats). Clean studio condenser mic, dry warm midrange, consistent energy and cadence from 0s to 30s with zero speaker drift. Same speaker, gender, pitch, and vocal personality from 0:00 to 0:30.",
    "outputPath": "Pixel Productions/EP034 - Why Do You Cry When You Laugh?/final.mp4",
    "gdriveBackedUp": false,
    "gdriveUrl": "",
    "sourceBackupZip": "",
    "backupNotes": "Local v2 Omni Flash build — pending Drive backup",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "0:00–0:10",
        "sceneTitle": "Scene 1 — HOOK",
        "subtitle": "You are not sad at all—so why do real tears suddenly pour down your face when you laugh really hard?",
        "keywords": [],
        "sfxCue": "Bouncy 8-bit laugh blips, crisp cyan tear plink, soft cutaway scan chime.",
        "visualFocus": "Centered 9:16 8-bit eye cutaway showing white eyeball, coral-red orbicularis muscle ring, and golden-amber lacrimal gland above the outer corner.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 1 Hook). Protagonist from Visual Identity Reference (shoulder-length chestnut-brown pixel hair #6b3e26, warm beige skin #efc09b, round dark pixel glasses #1f2937, cozy emerald-green sweater #2bb673 with cream collar) laughing joyfully against the cozy indigo-violet retro grid backdrop (#16142e / #25224a) with crisp pixel 'HA!' icons floating nearby. Clearly visible square pixels, 1px dark navy-black outlines, stepped pixel lighting, centered 9:16 vertical framing.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art educational animation (Scene 1: 0–10s HOOK) animating directly from the Scene 1 starting image. Strictly preserve the exact Visual Identity Reference (identical chestnut-brown pixel hair, round glasses, emerald-green sweater, indigo-violet grid backdrop, chunky square pixels). [0–4s] The protagonist bursts into huge bouncy 8-bit laughter, eyes scrunching tightly shut as cheerful pixel 'HA! HA!' bubbles pop rhythmically above. [4–7s] Suddenly two big shimmering electric-cyan pixel tear droplets pop out from the corners of their squinting eyes and roll down their cheeks, making them pause in amused confusion. [7–10s] Smooth intentional pixel zoom glides cleanly into the outer corner of the protagonist's eye, opening a crisp glowing 8-bit anatomical cutaway window. Audio: Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout. Single locked Male narrator (Warm, curious, clear, engaging science-educator tone, Neutral standard American English) speaks clearly: \"You are not sad at all—so why do real tears suddenly pour down your face when you laugh really hard?\" Playful 8-bit laugh-bounce blips, sparkling pixel tear-drop plink, and gentle zoom chime balanced under speech. Final Frame Continuity: Centered 9:16 8-bit eye cutaway showing the coral-red muscle ring and golden lacrimal gland under the brow ready for Scene 2."
      },
      {
        "id": "scene_02",
        "timeRange": "0:10–0:20",
        "sceneTitle": "Scene 2 — EXPLANATION",
        "subtitle": "Hard laughter squeezes the muscles around your eyes right against your tear glands, while excited nerve signals tell those glands to release extra tears!",
        "keywords": [],
        "sfxCue": "Soft 8-bit pulse squeeze, sparkling nerve ticks, crisp pixel droplet chimes.",
        "visualFocus": "Pulsing golden lacrimal gland releasing shimmering cyan pixel tears under rhythmic muscle squeeze and glowing nerve impulses.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 2 Explanation), continuing directly from Scene 1's eye cutaway. Strictly preserve the exact Visual Identity Reference from Scene 1 (identical warm beige skin tone #efc09b, indigo-violet backdrop #16142e, coral-red orbicularis oculi muscle ring #e05666, golden-amber lacrimal gland #ffbe2e tucked above the outer corner of the white pixel eye #f8fafc, shimmering cyan tear drops #36e2f8, 1px dark outlines, exact chunky square pixels). Crisp pixel arrows label 'MUSCLE SQUEEZE' and 'TEAR GLAND'.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art continuation (Scene 2: 10–20s EXPLANATION) animating directly from the Scene 2 starting image. Strictly preserve identical eye cutaway geometry, golden lacrimal gland, coral-red muscle ring, limited 10-color palette, and square pixel density from Scene 1. [0–5s] With each rhythmic laugh pulse, the coral-red orbicularis muscle ring contracts visibly inward, gently squeezing the golden-amber lacrimal gland like a tiny pixel sponge. [5–10s] Simultaneously, sparkling yellow nerve impulses zip down from the upper brow into the golden lacrimal gland, releasing a crisp stream of shimmering cyan pixel tear droplets across the eye and spilling over the lower lid. Audio: Continue the exact same Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"Hard laughter squeezes the muscles around your eyes right against your tear glands, while excited nerve signals tell those glands to release extra tears!\" Soft rhythmic 8-bit squeeze ticks, twinkling nerve-signal pings, and gentle cyan water-drop blips balanced cleanly under speech. Final Frame Continuity: Hold the golden lacrimal gland pulsing with shimmering cyan pixel tears flowing cleanly across the eye ready for Scene 3."
      },
      {
        "id": "scene_03",
        "timeRange": "0:20–0:30",
        "sceneTitle": "Scene 3 — REVEAL / TAKEAWAY",
        "subtitle": "So happy tears are a double team: facial muscle pressure plus nerve reflex—meaning your body literally squeezes joy right out of your eyes!",
        "keywords": [],
        "sfxCue": "Crisp pixel icon chime, soft sparkle wipe, warm 8-bit completion chord.",
        "visualFocus": "Beaming 8-bit protagonist with glasses adjusted, sparkling gold stars, and crisp 'HAPPY TEARS!' retro game badge.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 3 Reveal / Takeaway), continuing seamlessly from Scene 2's final state. Strictly preserve the exact Visual Identity Reference established in Scenes 1 and 2 (exact same protagonist with chestnut-brown pixel hair #6b3e26, round dark pixel glasses #1f2937, cozy emerald-green sweater #2bb673 with cream collar, indigo-violet retro grid backdrop #16142e / #25224a, identical square pixels and 1px outlines). The cutaway smoothly closes as the grinning protagonist wipes a bright cyan pixel tear beneath their glasses beside a crisp 8-bit equation icon: 'MUSCLE + NERVE = HAPPY TEARS'.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art final scene (Scene 3: 20–30s REVEAL / TAKEAWAY) animating directly from the Scene 3 starting image. Strictly preserve the exact protagonist appearance, glasses, emerald-green sweater, limited 10-color palette, and square pixel density established in Scenes 1 and 2. [0–5s] The glowing eye cutaway retracts cleanly while a tiny retro 8-bit split icon highlights 'MUSCLE SQUEEZE + NERVE SIGNAL' lighting up in warm gold and cyan. [5–10s] The protagonist pushes their pixel glasses back into place, wipes away the last sparkling cyan tear, and beams happily with tiny floating golden star pixels in a satisfying retro game finish. Audio: Continue the exact same Continuous unbroken Upbeat, curious 8-bit chiptune educational soundtrack (NES / Game Boy inspired) at 112 BPM (Warm 25% pulse-wave lead melody, bouncy triangle-wave bassline, subtle 12.5% pulse arpeggio chords, soft crisp 8-bit noise percussion), identical melody, instruments, tempo, and balanced volume throughout, resolving smoothly on an upbeat final 8-bit chord. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"So happy tears are a double team: facial muscle pressure plus nerve reflex—meaning your body literally squeezes joy right out of your eyes!\" Crisp sparkle pop and warm 8-bit achievement chime. Final Frame Continuity: Clean centered 9:16 retro game hero frame of the beaming protagonist with crisp 'HAPPY TEARS!' pixel completion badge."
      }
    ],
    "fbCopy": {
      "hookCaption": "You are not sad at all—so why do real tears suddenly pour down your face when you laugh really hard?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#HumanAnatomy",
        "#HumanBody"
      ],
      "altHook": "Why Do You Cry When You Laugh?"
    }
  },
  {
    "episodeId": "ep035_loud_chewing",
    "title": "Why Does Chewing Sound So Loud with Earplugs?",
    "category": "Science & Physics",
    "status": "PENDING_REVIEW",
    "durationSec": 30,
    "renderMode": "omni_flash_8bit",
    "voiceoverAllowed": true,
    "audioSummary": "30s 8-Bit Chiptune BGM + Locked Single-Voice VO (mastered)",
    "visualIdentityRef": "Authentic 8-bit retro video-game pixel art (NES/SNES educational cartridge style) with clearly visible chunky square pixels, crisp 1px dark navy-black outlines (#0b1021), stepped pixel shading, and consistent pixel density across all 3 scenes. Main Character (Protagonist): 8-bit stylized young adult with neat short black pixel hair (#1a1d2b), warm olive-tan skin (#d8a274), wearing a crisp burnt-orange retro crewneck sweatshirt (#d96b27) with light grey collar trim (#cbd5e1), holding a crunchy golden pixel potato chip (#ffbe2e), wearing bright electric-cyan foam earplugs (#36e2f8) in their ears, exact 1:4.5 retro proportions across Scenes 1–3. Environment: Quiet midnight-indigo retro room backdrop (#0f172a / #1c2947) with muted grey outside sound-wave dots (#64748b) bouncing away harmlessly. Anatomical Cutaway Identity: Crisp 8-bit side-profile cutaway of the jawbone, skull bone (#edf2f7), outer ear canal blocked by the bright cyan foam earplug (#36e2f8), taut coral-pink eardrum (#e87a90), and pulsing amber low-frequency pixel sound waves (#ffbe2e) reflecting inside the trapped canal. Fixed 10-color limited retro palette.",
    "audioIdentityRef": "Background Music: Continuous 30-second Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (G major), featuring Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm. Mood: Awe-inspiring, bright, exploratory, smooth continuous progression. Same unbroken soundtrack across Scenes 1, 2, and 3 (no track changes, no tempo drift, no instrument swaps). Voiceover: Single locked Male narrator throughout all 3 scenes — Warm, curious, clear, engaging science-educator tone, Neutral standard American English, Steady, crisp, conversational explainer pace (~145 WPM, exact 10-second beats). Clean studio condenser mic, dry warm midrange, consistent energy and cadence from 0s to 30s with zero speaker drift. Same speaker, gender, pitch, and vocal personality from 0:00 to 0:30.",
    "outputPath": "Pixel Productions/EP035 - Why Does Chewing Sound So Loud with Earplugs?/final.mp4",
    "gdriveBackedUp": false,
    "gdriveUrl": "",
    "sourceBackupZip": "",
    "backupNotes": "Local v2 Omni Flash build — pending Drive backup",
    "beats": [
      {
        "id": "scene_01",
        "timeRange": "0:00–0:10",
        "sceneTitle": "Scene 1 — HOOK",
        "subtitle": "Earplugs are supposed to make the world quieter—so why does taking one crunchy bite suddenly sound like thunder inside your head?",
        "keywords": [],
        "sfxCue": "Deep comical 8-bit echoing crunch, retro volume-spike blip, cutaway zoom chime.",
        "visualFocus": "Centered 9:16 8-bit side-profile cutaway showing ivory jawbone, skull bone, ear canal blocked by bright cyan earplug, and coral-pink eardrum.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 1 Hook). Protagonist from Visual Identity Reference (short black pixel hair #1a1d2b, warm olive-tan skin #d8a274, burnt-orange crewneck sweatshirt #d96b27, bright electric-cyan foam earplug #36e2f8 visible in ear, 1:4.5 proportions) raising a crunchy golden 8-bit potato chip (#ffbe2e) to their mouth against the quiet midnight-indigo pixel grid room (#0f172a / #1c2947). Small muted grey outside noise waves bounce harmlessly off the cyan earplug, clearly visible square pixels, 1px dark outlines, centered 9:16 vertical framing.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art educational animation (Scene 1: 0–10s HOOK) animating directly from the Scene 1 starting image. Strictly preserve the exact Visual Identity Reference (identical short black hair, burnt-orange sweatshirt, bright cyan foam earplug, golden chip, midnight-indigo room, chunky square pixels). [0–3s] The protagonist calmly enjoys the peaceful quiet while tiny grey exterior sound lines bounce off the cyan earplug; then they take one bite of the golden pixel chip. [3–7s] BOOM! Huge comical amber 8-bit sound-wave rings pulse dramatically inside their head as their eyes pop wide open in surprise and a crisp pixel volume bar jumps into bright amber. [7–10s] Smooth intentional pixel zoom glides straight into the side of the protagonist's jaw and plugged ear, opening a glowing 8-bit anatomical cutaway window. Audio: Continuous unbroken Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm), identical melody, instruments, tempo, and balanced volume throughout. Single locked Male narrator (Warm, curious, clear, engaging science-educator tone, Neutral standard American English) speaks clearly: \"Earplugs are supposed to make the world quieter—so why does taking one crunchy bite suddenly sound like thunder inside your head?\" Tiny muffled ambient silence broken by a comical echoing 8-bit bassy crunch and crisp cutaway scan blip balanced cleanly under speech. Final Frame Continuity: Centered 9:16 8-bit side cutaway showing the ivory jawbone, skull, plugged cyan earplug, and coral-pink eardrum ready for Scene 2."
      },
      {
        "id": "scene_02",
        "timeRange": "0:10–0:20",
        "sceneTitle": "Scene 2 — EXPLANATION",
        "subtitle": "Chewing sends vibrations straight through your jawbone into your ear canal. With an earplug blocking the exit, those trapped waves bounce right back onto your eardrum!",
        "keywords": [],
        "sfxCue": "Low 8-bit jaw-vibration thump, retro ping-pong echo ticks, crisp diagram pop.",
        "visualFocus": "Glowing amber sound waves reverberating between the cyan earplug and coral-pink eardrum with crisp 'OCCLUSION EFFECT' retro label.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 2 Explanation), continuing directly from Scene 1's jaw-and-ear cutaway. Strictly preserve the exact Visual Identity Reference established in Scene 1 (identical ivory jawbone and skull #edf2f7, bright electric-cyan foam earplug #36e2f8 plugging the outer ear canal, coral-pink eardrum #e87a90, burnt-orange collar edge #d96b27, midnight-indigo grid backdrop #0f172a, 1px dark outlines, same chunky square pixels). Glowing amber pixel wave arrows rise from the chewing jaw teeth up along the bone toward the plugged ear canal.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art continuation (Scene 2: 10–20s EXPLANATION) animating directly from the Scene 2 starting image. Strictly preserve identical skull cutaway, jawbone, bright cyan earplug, coral-pink eardrum, limited 10-color palette, and square pixel density from Scene 1. [0–4s] As the pixel jaw chews rhythmically, glowing amber vibration ripples travel straight up through the ivory jawbone and skull directly into the hollow ear canal (labeled 'BONE CONDUCTION'). [4–8s] Inside the ear canal, the amber sound waves slam into the bright cyan foam earplug blocking the exit and ricochet sharply backward onto the vibrating coral-pink eardrum, amplifying in brightness. [8–10s] A crisp side-by-side mini 8-bit indicator compares 'OPEN EAR: ESCAPES' (waves floating out freely) versus 'PLUGGED: TRAPPED' (waves bouncing louder inside). Audio: Continue the exact same Continuous unbroken Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm), identical melody, instruments, tempo, and balanced volume throughout. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"Chewing sends vibrations straight through your jawbone into your ear canal. With an earplug blocking the exit, those trapped waves bounce right back onto your eardrum!\" Low rhythmic 8-bit bone-rumble pulses and crisp retro ping-pong bounce sounds balanced cleanly under voiceover. Final Frame Continuity: Hold the glowing trapped amber waves bouncing between the cyan earplug and coral-pink eardrum with 'OCCLUSION EFFECT' pixel label ready for Scene 3."
      },
      {
        "id": "scene_03",
        "timeRange": "0:20–0:30",
        "sceneTitle": "Scene 3 — REVEAL / TAKEAWAY",
        "subtitle": "Scientists call this the occlusion effect! Your earplugs turn your own ear canal into a tiny echo chamber for every crunchy snack.",
        "keywords": [],
        "sfxCue": "Crisp 8-bit earplug pop, normal light chip crunch, warm 8-bit completion chord.",
        "visualFocus": "Grinning 8-bit protagonist holding removed cyan earplug and golden chip with crisp 'OCCLUSION EFFECT!' retro completion badge.",
        "imagePrompt": "9:16 vertical authentic 8-bit retro video-game pixel art starting frame (Scene 3 Reveal / Takeaway), continuing seamlessly from Scene 2's final state. Strictly preserve the exact Visual Identity Reference established in Scenes 1 and 2 (exact same protagonist with short black pixel hair #1a1d2b, warm olive-tan skin #d8a274, burnt-orange crewneck sweatshirt #d96b27, midnight-indigo pixel room backdrop #0f172a / #1c2947, identical chunky square pixels and 1px outlines). The cutaway fades out as the protagonist gently pulls out the bright cyan foam earplug (#36e2f8) while holding a golden pixel chip, watching the amber waves escape gently into the open air.",
        "videoPrompt": "Google Omni Flash 10-second 9:16 vertical 8-bit retro pixel-art final scene (Scene 3: 20–30s REVEAL / TAKEAWAY) animating directly from the Scene 3 starting image. Strictly preserve the exact protagonist appearance, burnt-orange sweatshirt, cyan earplug, golden chip, limited 10-color palette, and square pixel density established in Scenes 1 and 2. [0–5s] The character pops the bright cyan earplug out with a crisp pixel pop; the loud trapped amber echo waves immediately release softly into tiny calm cyan ripples floating away into the room. [5–10s] The character takes a happy normal crunch of the golden chip with a tiny peaceful volume bar and grins knowingly beneath a crisp retro game badge reading 'OCCLUSION EFFECT!'. Audio: Continue the exact same Continuous unbroken Atmospheric, wonder-filled 8-bit sci-fi educational chiptune at 106 BPM (Bell-like 50% square melody, shimmering fast chiptune arpeggios, warm triangle bass, gentle retro pulse rhythm), identical melody, instruments, tempo, and balanced volume throughout, resolving smoothly on a satisfying final 8-bit chord. Exact same locked Male narrator from Scene 1 continues seamlessly with identical tone, accent, and steady pace: \"Scientists call this the occlusion effect! Your earplugs turn your own ear canal into a tiny echo chamber for every crunchy snack.\" Crisp pixel pop-out SFX, light normal chip crunch, and warm 8-bit completion arpeggio. Final Frame Continuity: Clean centered 9:16 retro game hero frame of the grinning protagonist holding the cyan earplug with crisp 'OCCLUSION EFFECT!' pixel badge."
      }
    ],
    "fbCopy": {
      "hookCaption": "Earplugs are supposed to make the world quieter—so why does taking one crunchy bite suddenly sound like thunder inside your head?",
      "hashtags": [
        "#PixelArt",
        "#ReelsViral",
        "#Animation",
        "#PhysicsFacts",
        "#ScienceExplained"
      ],
      "altHook": "Why Does Chewing Sound So Loud with Earplugs?"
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
