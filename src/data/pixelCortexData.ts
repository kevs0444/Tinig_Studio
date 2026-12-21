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
    episodeId: "ep001_scraped_knee",
    title: "What Happens Inside Your Body When You Get a Scraped Knee?",
    status: "PENDING_REVIEW",
    durationSec: 30,
    renderMode: "pure_pixel_only",
    voiceoverAllowed: false,
    audioSummary: "SNES-grade procedural score + DSP SFX · -14.50 LUFS · -0.96 dBTP · Zero Voiceover",
    outputPath: "Pixel Productions/EP001 - What Happens Inside Your Body When You Get a Scraped Knee/final.mp4",
    beats: [
      {
        id: "scene_01_accident",
        timeRange: "00:00–00:04",
        sceneTitle: "The Accident",
        subtitle: "You just scraped your knee...",
        keywords: ["scraped", "knee"],
        sfxCue: "8-bit footsteps, retro impact starburst, digital damage blip",
        visualFocus: "Fixed-bone runner trip -> sculpted macro knee abrasion + reticle",
      },
      {
        id: "scene_02_skin_layers",
        timeRange: "00:04–00:09",
        sceneTitle: "Inside Your Skin",
        subtitle: "Your skin's protective layer is damaged.",
        keywords: ["protective", "layer"],
        sfxCue: "Digital macro-to-micro transition whoosh + subtle ambience",
        visualFocus: "3D skin cutaway revealing epidermis, dermis, capillaries, nerve endings",
      },
      {
        id: "scene_03_blood_platelets",
        timeRange: "00:09–00:15",
        sceneTitle: "Blood and Platelets",
        subtitle: "Blood escapes. Platelets rush to help.",
        keywords: ["Blood", "Platelets"],
        sfxCue: "Low electronic pulse + micro blood-flow shimmer",
        visualFocus: "Flowing crimson RBCs leaking upward vs. golden platelets rushing in",
      },
      {
        id: "scene_04_clot_formation",
        timeRange: "00:15–00:20",
        sceneTitle: "Clot Formation",
        subtitle: "They help form a protective clot.",
        keywords: ["protective clot"],
        sfxCue: "8-bit digital activation clicks + weave ticks",
        visualFocus: "Spiky activated platelets + ivory cross-linked fibrin mesh",
      },
      {
        id: "scene_05_scab",
        timeRange: "00:20–00:25",
        sceneTitle: "The Scab",
        subtitle: "The clot dries into a protective scab.",
        keywords: ["dries", "scab"],
        sfxCue: "Soft pixel crackle + retro transition sweep",
        visualFocus: "Macro pullback showing gradual Bayer-dithered scab drying",
      },
      {
        id: "scene_06_healing",
        timeRange: "00:25–00:30",
        sceneTitle: "Healing",
        subtitle: "New skin cells begin repairing the damage!",
        keywords: ["skin cells", "repairing"],
        sfxCue: "Warm 8-bit healing melody + positive completion chime",
        visualFocus: "New keratinocytes migrating beneath attached scab -> 'YOUR BODY IS AMAZING.'",
      },
    ],
    fbCopy: {
      hookCaption:
        "You scrape your knee—and in seconds, an emergency crew wakes up inside your skin.\nWatch tiny platelets rush to seal the breach before a protective scab dries.\nEver picked a scab too early? Tell us below!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      hashtags: [
        "#PixelCortex",
        "#ScienceInPixels",
        "#HumanBody",
        "#HowItWorks",
        "#ReelsScience",
      ],
      altHook: "What really happens 1 second after you scrape your knee?",
    },
  },
  {
    episodeId: "ep002_wrinkled_fingers",
    title: "Why Do Your Fingers Wrinkle in Water?",
    status: "PENDING_REVIEW",
    durationSec: 35,
    renderMode: "pure_pixel_only",
    voiceoverAllowed: false,
    audioSummary: "SNES-grade seamless loop score + DSP SFX · -14.33 LUFS · -0.91 dBTP · Zero Voiceover",
    outputPath: "Pixel Productions/EP002 - Why Do Your Fingers Wrinkle in Water/final.mp4",
    beats: [
      {
        id: "scene_01_hook",
        timeRange: "00:00–00:05",
        sceneTitle: "Wet Fingers Hook",
        subtitle: "WHY DO YOUR FINGERS WRINKLE IN WATER?",
        keywords: ["FINGERS", "WRINKLE"],
        sfxCue: "Water ripple chime + pixel splash blip",
        visualFocus: "Close-up of submerged fingertips beginning to ridge",
      },
      {
        id: "scene_02_myth",
        timeRange: "00:05–00:11",
        sceneTitle: "Not Just Soaking",
        subtitle: "IT'S NOT JUST WATER SOAKING IN!",
        keywords: ["NOT JUST", "SOAKING"],
        sfxCue: "Retro record-blip + cross-section zoom whoosh",
        visualFocus: "Skin cross-section debunking passive water absorption",
      },
      {
        id: "scene_03_nerves",
        timeRange: "00:11–00:17",
        sceneTitle: "Autonomic Signal",
        subtitle: "YOUR NERVOUS SYSTEM IS INVOLVED.",
        keywords: ["NERVOUS SYSTEM"],
        sfxCue: "Digital nerve impulse ping + soft synth pulse",
        visualFocus: "Sympathetic nerve signal traveling down into fingertip dermis",
      },
      {
        id: "scene_04_vessels",
        timeRange: "00:17–00:23",
        sceneTitle: "Vasoconstriction",
        subtitle: "BLOOD VESSELS NARROW BENEATH YOUR SKIN.",
        keywords: ["BLOOD VESSELS", "NARROW"],
        sfxCue: "Subtle hydraulic tighten sweep + micro blood-flow ticks",
        visualFocus: "Capillaries constricting to reduce fingertip pulp volume",
      },
      {
        id: "scene_05_ridges",
        timeRange: "00:23–00:29",
        sceneTitle: "Rain-Tread Ridges",
        subtitle: "THIS CREATES THE WRINKLED APPEARANCE.",
        keywords: ["WRINKLED"],
        sfxCue: "Tactile pixel grip snap + bright reveal chord",
        visualFocus: "Overlying skin pulling into rain-tread ridges for wet grip",
      },
      {
        id: "scene_06_loop",
        timeRange: "00:29–00:35",
        sceneTitle: "Seamless Loop Outro",
        subtitle: "YOUR BODY IS FULL OF SURPRISES!",
        keywords: ["SURPRISES"],
        sfxCue: "Warm looping cadence resolving back to frame 0",
        visualFocus: "C1-continuous visual pullback looping cleanly into hook",
      },
    ],
    fbCopy: {
      hookCaption:
        "Your fingers wrinkle in water—but it's not soaking! 🧬\nDeep beneath your skin, an automatic signal quietly takes over the moment they soak.\nDid you know your nerves control it? Drop a comment!\nFollow Pixel Cortex for retro pixel-art science inside your body.",
      hashtags: [
        "#PixelCortex",
        "#ScienceInPixels",
        "#HumanBody",
        "#PruneyFingers",
        "#ReelsScience",
      ],
      altHook: "Your fingers don't wrinkle because they soak up water.",
    },
  },
  {
    episodeId: "ep003_bruise_outline",
    title: "What Happens Inside Your Body When You Get a Bruise?",
    status: "QUEUED",
    durationSec: 45,
    renderMode: "pure_pixel_only",
    voiceoverAllowed: false,
    audioSummary: "Planned SNES score + impact/capillary SFX · Zero Voiceover",
    outputPath: "Pixel Productions/EP003 - What Happens Inside Your Body When You Get a Bruise/final.mp4",
    beats: [
      {
        id: "beat_01",
        timeRange: "00:00–00:07",
        sceneTitle: "Normal Skin & Vessels",
        subtitle: "Beneath your skin run tiny fragile blood vessels.",
        keywords: ["blood vessels"],
        sfxCue: "Soft digital pulse",
        visualFocus: "Reuse ANAT-SKIN-001 & ANAT-CAPILLARY-001",
      },
      {
        id: "beat_02",
        timeRange: "00:07–00:16",
        sceneTitle: "Blunt Impact & Leak",
        subtitle: "A bump tears capillaries without breaking the surface.",
        keywords: ["capillaries"],
        sfxCue: "Low retro thud + micro blip",
        visualFocus: "RBCs escaping intact outer skin into dermis",
      },
    ],
    fbCopy: {
      hookCaption:
        "Why does a bruise change from purple to green to yellow?\nTrapped blood cells beneath intact skin break down step by step over days.\nHave you ever noticed a mystery bruise? Drop it below!\nFollow Pixel Cortex for bite-sized pixel-art anatomy and science.",
      hashtags: [
        "#PixelCortex",
        "#ScienceInPixels",
        "#BruiseScience",
        "#HumanBody",
        "#ReelsScience",
      ],
      altHook: "Why bruises turn green and yellow before they disappear.",
    },
  },
];

export const PIXEL_CORTEX_ASSETS: PixelCortexAsset[] = [
  { assetId: "BODY-HUMAN-001", name: "Human Body Master Reference", system: "full_body", category: "character", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "BODY-HUMAN-INTERNAL-001", name: "Human Body Internal Anatomy Overlays", system: "full_body", category: "anatomy", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "BODY-HEAD-001", name: "Head", system: "head", category: "body_part", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "BODY-TORSO-001", name: "Torso", system: "torso", category: "body_part", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "BODY-ARM-001", name: "Upper Limb (Arm)", system: "upper_limb", category: "body_part", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "BODY-LEG-001", name: "Lower Limb (Leg)", system: "lower_limb", category: "body_part", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "BODY-KNEE-001", name: "Knee & Patella", system: "skeletal", category: "body_part", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "ANAT-SKIN-001", name: "Skin & Wound Cross-Section", system: "integumentary", category: "anatomy", accuracyTier: "accurate", approvalStatus: "draft" },
  { assetId: "ANAT-CAPILLARY-001", name: "Capillary Vessel Segment", system: "circulatory", category: "anatomy", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "CELL-RBC-001", name: "Red Blood Cell", system: "blood", category: "cell", accuracyTier: "accurate", approvalStatus: "draft" },
  { assetId: "CELL-WBC-001", name: "White Blood Cell (Neutrophil)", system: "immune", category: "cell", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "CELL-PLATELET-001", name: "Platelet", system: "blood", category: "cell", accuracyTier: "accurate", approvalStatus: "draft" },
  { assetId: "CELL-KERATINOCYTE-001", name: "Skin Cell (Keratinocyte)", system: "integumentary", category: "cell", accuracyTier: "simplified_educational", approvalStatus: "draft" },
  { assetId: "CELL-FIBRIN-001", name: "Fibrin Mesh & Strands", system: "blood", category: "process", accuracyTier: "simplified_educational", approvalStatus: "draft" },
];
