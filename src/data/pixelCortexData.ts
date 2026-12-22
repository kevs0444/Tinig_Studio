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
      "hookCaption": "You scrape your knee—and in seconds, an emergency crew wakes up inside your skin.\nWatch tiny platelets rush to seal the breach before a protective scab dries.\nEver picked a scab too early? Tell us below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#HumanBody",
        "#HowItWorks",
        "#ReelsScience"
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
      "hookCaption": "Your fingers wrinkle in water—but it's not soaking! 🧬\nDeep beneath your skin, an automatic signal quietly takes over the moment they soak.\nDid you know your nerves control it? Drop a comment!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#HumanBody",
        "#PruneyFingers",
        "#ReelsScience"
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
      "hookCaption": "Why does cold ice cream make your forehead hurt? 🍦\nOne icy bite triggers a surprising chain reaction inside your head—and it's not your brain freezing.\nHow fast do you get brain freeze? Comment below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#BrainFreeze",
        "#HumanBody",
        "#ReelsScience"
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
      "hookCaption": "Why does your skin get bumpy when you're cold or scared? 🧬\nTiny hidden muscles beneath every hair quietly spring into action on their own.\nDo you get goosebumps from music too? Comment below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#Goosebumps",
        "#HumanBody",
        "#ReelsScience"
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
      "hookCaption": "Ever felt your eyelid suddenly flutter out of nowhere? 👀\nIt's not your eyeball moving—a tiny hidden muscle ring around your eye is firing on its own.\nWhen does yours usually start twitching? Comment below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#EyelidTwitch",
        "#HumanBody",
        "#ReelsScience"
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
      "hookCaption": "Ever wondered what actually makes that sudden \"hic\" sound? 🫁\nIt starts with a surprise twitch beneath your lungs that sets off a split-second chain reaction.\nWhat's your go-to trick to stop hiccups? Comment below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#HumanBody",
        "#Hiccups",
        "#ReelsScience"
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
      "hookCaption": "Ever stood up and felt strange tingling needles in your leg? ⚡\nIt's not your blood stopping—something surprising is happening along your sensory nerves.\nHow long does yours usually last? Comment below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      "hashtags": [
        "#PixelCortex",
        "#ScienceInPixels",
        "#NervousSystem",
        "#Paresthesia",
        "#ReelsScience"
      ],
      "altHook": "Your leg didn't actually fall asleep—your nerves did this."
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
