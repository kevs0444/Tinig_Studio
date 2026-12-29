import type { PaceOption } from "./data/scriptData";

export type StudioBrand = "system_shapers" | "pixel_cortex";
export type PixelCortexTab =
  | "pc_episodes"
  | "pc_storyboards"
  | "pc_assets"
  | "pc_fb_copy"
  | "pc_insights";
export type ActiveTab = "studio" | "beats" | "takes" | "srt" | "topics" | "insights" | "admin";
export type EditorMode = "beats" | "full";
export type AudioExportFormat = "mp3" | "wav";
export type TtsProvider = "gemini" | "elevenlabs";
export type NarrationMode = "auto" | "single" | "multi";
export type MultiVoiceRole = "narrator" | "male" | "female";

export interface MultiVoiceCast {
  maleVoiceId: string;
  femaleVoiceId: string;
}

export interface DramaScriptSegment {
  id: string;
  role: MultiVoiceRole;
  text: string;
  cue?: string;
  pauseAfterMs: number;
  isQuote: boolean;
}
export type ElevenLabsModelId = "eleven_v3" | "eleven_multilingual_v2";
export type ElevenLabsLanguageCode = "tl" | "en" | "auto";
export type ElevenLabsTaglishMode = "taglish" | "tagalog" | "english_ph" | "auto";

export interface ElevenLabsVoiceItem {
  id: string;
  name: string;
  category: string;
  accent?: string;
  gender?: string;
  description?: string;
  previewUrl?: string;
  isCustom: boolean;
}

export interface ElevenLabsSubscriptionInfo {
  tier: string;
  characterCount: number;
  characterLimit: number;
  remainingCharacters: number;
  status: string;
}

export interface AudioTake {
  id: string;
  label: string;
  scope: "full" | "beat";
  beatIndex?: number;
  provider: TtsProvider;
  voiceId: string;
  voiceLabel: string;
  styleLabel: string;
  pace: PaceOption;
  audioUrl: string;
  mp3Url: string;
  wavUrl: string | null;
  durationSeconds: number;
  sampleRate: number;
  bitrateKbps: number;
  mp3ByteLength: number;
  wavByteLength: number;
  peaks: number[];
  createdAt: string;
  textSnapshot: string;
}

export type PronunciationRuleCategory =
  | "brand"
  | "tagalog_stress"
  | "tagalog_glide"
  | "folklore_local"
  | "spanish_ph"
  | "science_english"
  | "abbreviation"
  | "custom";

export interface PronunciationRule {
  id: string;
  written: string;
  spoken: string;
  note?: string;
  category?: PronunciationRuleCategory;
  tagalogOnly?: boolean;
  caseSensitive?: boolean;
  enabled: boolean;
}

export interface AppliedPronunciationFix {
  written: string;
  spoken: string;
  source: "algorithmic" | "lexicon" | "ai_coach";
  note?: string;
}

export interface PronunciationCoachSuggestion {
  written: string;
  spoken: string;
  reason: string;
  category: PronunciationRuleCategory;
}

export interface PronunciationCoachResponse {
  suggestions: PronunciationCoachSuggestion[];
  geminiStyleGuidance: string;
  cached?: boolean;
  model?: string;
  error?: string;
}

export interface TtsApiResponse {
  audioBase64: string;
  mimeType: string;
  wavBase64?: string;
  provider?: TtsProvider;
  modelUsed?: string;
  voiceId: string;
  voiceLabel?: string;
  prebuiltVoice: string;
  sampleRate: number;
  bitrateKbps: number;
  durationSeconds: number;
  byteLength: number;
  wavByteLength?: number;
  peaks?: number[];
  appliedPronunciationFixes?: AppliedPronunciationFix[];
  pronunciationCoachGuidance?: string;
  fallbackNotice?: string;
  skippedModels?: string[];
  failedModel?: string;
  failureCode?: "rate_limit" | "timeout" | "unavailable";
  error?: string;
}

export type InsightRangePreset =
  | "7d"
  | "14d"
  | "30d"
  | "90d"
  | "this_month"
  | "last_month"
  | "ytd"
  | "all"
  | "custom";
export type InsightGranularity = "daily" | "weekly" | "monthly";
export type InsightChartMode = "area" | "bar";

export interface InsightCustomDateRange {
  startDate: string;
  endDate: string;
}

export interface PageInsightRow {
  id: string;
  date: string;
  metric: string;
  value: number;
  sourceFile: string;
  driveFileUrl?: string;
  uploadedAtMs: number;
  updatedAtMs: number;
}

export interface AggregatedInsightPoint {
  id: string;
  periodKey: string;
  label: string;
  fullLabel: string;
  dateStart: string;
  dateEnd: string;
  metric: string;
  value: number;
  dayCount: number;
  sourceFile: string;
  driveFileUrl?: string;
}

export type ContentPostType = "Reel" | "Photo" | "Video" | "Text" | "Other";

export interface ContentPostInsight {
  postId: string;
  pageId: string;
  pageName: string;
  title: string;
  durationSec: number;
  publishTime: string;
  publishDate: string;
  permalink: string;
  postType: ContentPostType;
  avgSecondsViewed: number | null;
  secondsViewed: number | null;
  comments: number;
  distribution: string;
  impressions: number;
  interactions: number;
  netFollows: number;
  reactions: number;
  saves: number;
  shares: number;
  viewers: number;
  views: number;
  sourceFile: string;
  driveFileUrl?: string;
  uploadedAtMs: number;
  updatedAtMs: number;
}

export interface ParsedMetaCsvResult {
  format?: "daily_metric" | "content_summary";
  metric: string;
  rows: PageInsightRow[];
  contentPosts?: ContentPostInsight[];
  reportLabel?: string;
  cleanCsvUtf8: string;
  dateStart: string;
  dateEnd: string;
  totalValue: number;
  peakRow: PageInsightRow | null;
  warnings: string[];
}
