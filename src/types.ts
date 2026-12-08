import type { PaceOption } from "./data/scriptData";

export type ActiveTab = "studio" | "beats" | "takes" | "srt";
export type EditorMode = "beats" | "full";
export type AudioExportFormat = "mp3" | "wav";

export interface AudioTake {
  id: string;
  label: string;
  scope: "full" | "beat";
  beatIndex?: number;
  voiceId: string;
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

export interface TtsApiResponse {
  audioBase64: string;
  mimeType: string;
  wavBase64?: string;
  voiceId: string;
  prebuiltVoice: string;
  sampleRate: number;
  bitrateKbps: number;
  durationSeconds: number;
  byteLength: number;
  wavByteLength?: number;
  peaks?: number[];
  error?: string;
}
