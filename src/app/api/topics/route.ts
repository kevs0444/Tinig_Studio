import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SEEDED_TOPICS, type StudioTopicItem, type TopicProductionStatus, type TopicSeriesCategory } from "@/data/topicsData";
import { SESSION_COOKIE_NAME, isRequestAuthenticated } from "@/lib/studioAuth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RawSheetTopic {
  id?: string;
  title?: string;
  series?: string;
  duration_label?: string;
  voice_file?: string;
  status?: string;
  gdrive_backed_up?: boolean;
  gdrive_url?: string;
  fb_status?: string;
  fb_video_id?: string;
  fb_scheduled_at_ms?: number;
  fb_scheduled_label?: string;
  fb_caption?: string;
  fb_description?: string;
  fb_hashtags?: string[];
  qa_overall?: number | null;
  qa_hook?: number | null;
  notes?: string;
  created_at_ms?: number;
  updated_at_ms?: number;
}

function sheetRowToStudioTopic(row: RawSheetTopic): StudioTopicItem | null {
  const id = String(row.id ?? "").trim();
  const title = String(row.title ?? "").trim();
  if (!id || !title) return null;

  return {
    id,
    title,
    series: (row.series || "Kultura ng Pilipinas") as TopicSeriesCategory,
    durationLabel: String(row.duration_label ?? ""),
    voiceFile: String(row.voice_file ?? ""),
    status: (row.status || "idea") as TopicProductionStatus,
    gdriveBackedUp: Boolean(row.gdrive_backed_up),
    gdriveUrl: String(row.gdrive_url ?? ""),
    fbStatus: String(row.fb_status ?? ""),
    fbVideoId: String(row.fb_video_id ?? ""),
    fbScheduledAtMs: Number(row.fb_scheduled_at_ms) || 0,
    fbScheduledLabel: String(row.fb_scheduled_label ?? ""),
    fbCaption: String(row.fb_caption ?? ""),
    fbDescription: String(row.fb_description ?? ""),
    fbHashtags: Array.isArray(row.fb_hashtags) ? row.fb_hashtags.map(String) : [],
    qaOverall: typeof row.qa_overall === "number" ? row.qa_overall : null,
    qaHook: typeof row.qa_hook === "number" ? row.qa_hook : null,
    notes: String(row.notes ?? ""),
    isSeeded: true,
    createdAtMs: Number(row.created_at_ms) || 0,
    updatedAtMs: Number(row.updated_at_ms) || 0,
  };
}

function studioTopicToSheetRow(item: StudioTopicItem): RawSheetTopic {
  return {
    id: item.id,
    title: item.title,
    series: item.series,
    duration_label: item.durationLabel,
    voice_file: item.voiceFile,
    status: item.status,
    gdrive_backed_up: item.gdriveBackedUp,
    gdrive_url: item.gdriveUrl,
    fb_status: item.fbStatus ?? "",
    fb_video_id: item.fbVideoId ?? "",
    fb_scheduled_at_ms: item.fbScheduledAtMs ?? 0,
    fb_scheduled_label: item.fbScheduledLabel ?? "",
    fb_caption: item.fbCaption ?? "",
    fb_description: item.fbDescription ?? "",
    fb_hashtags: item.fbHashtags ?? [],
    qa_overall: item.qaOverall ?? null,
    qa_hook: item.qaHook ?? null,
    notes: item.notes,
    created_at_ms: item.createdAtMs,
    updated_at_ms: item.updatedAtMs,
  };
}

async function checkAuth(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!isRequestAuthenticated(sessionCookie)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const authErr = await checkAuth();
  if (authErr) return authErr;

  const webappUrl = process.env.TINIG_GSHEET_WEBAPP_URL?.trim();
  const secret = process.env.TINIG_GSHEET_SECRET?.trim();

  if (!webappUrl || !secret) {
    return NextResponse.json({
      source: "seed",
      topics: SEEDED_TOPICS,
    });
  }

  try {
    const sep = webappUrl.includes("?") ? "&" : "?";
    const res = await fetch(`${webappUrl}${sep}secret=${encodeURIComponent(secret)}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Sheet Web App HTTP ${res.status}`);
    }
    const payload = (await res.json()) as { ok?: boolean; topics?: RawSheetTopic[]; error?: string };
    if (!payload.ok || !Array.isArray(payload.topics)) {
      throw new Error(payload.error || "Invalid response from Google Sheet DB");
    }

    const mapped = payload.topics
      .map(sheetRowToStudioTopic)
      .filter((t): t is StudioTopicItem => t !== null);

    return NextResponse.json({
      source: "gsheet",
      topics: mapped.length > 0 ? mapped : SEEDED_TOPICS,
    });
  } catch (err) {
    return NextResponse.json({
      source: "seed",
      warning: err instanceof Error ? err.message : "Failed to reach Google Sheet DB",
      topics: SEEDED_TOPICS,
    });
  }
}

export async function POST(request: Request) {
  const authErr = await checkAuth();
  if (authErr) return authErr;

  const webappUrl = process.env.TINIG_GSHEET_WEBAPP_URL?.trim();
  const secret = process.env.TINIG_GSHEET_SECRET?.trim();

  let body: { action?: string; topic?: StudioTopicItem; id?: string } = {};
  try {
    body = (await request.json()) as { action?: string; topic?: StudioTopicItem; id?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!webappUrl || !secret) {
    return NextResponse.json({ ok: true, persisted: "local_only" });
  }

  const action = body.action === "delete" ? "delete" : "upsert";
  const outbound =
    action === "delete"
      ? { secret, action: "delete", id: body.id ?? "" }
      : { secret, action: "upsert", topic: body.topic ? studioTopicToSheetRow(body.topic) : null };

  try {
    const res = await fetch(webappUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(outbound),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Sheet Web App HTTP ${res.status}`);
    }
    const payload = (await res.json()) as { ok?: boolean; error?: string };
    if (!payload.ok) {
      throw new Error(payload.error || "Google Sheet DB write failed");
    }
    return NextResponse.json({ ok: true, persisted: "gsheet" });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Google Sheet DB write failed",
      },
      { status: 502 }
    );
  }
}
