import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSeededInsightsForBrand } from "@/data/insightsData";
import { SESSION_COOKIE_NAME, isRequestAuthenticated } from "@/lib/studioAuth";
import type { PageInsightRow, StudioBrand } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ROWS_PER_POST = 5000;
const MAX_BACKUP_CSV_BYTES = 1_500_000;

interface RawSheetInsightRow {
  id?: string;
  date?: string;
  metric?: string;
  value?: number | string;
  source_file?: string;
  sourceFile?: string;
  drive_file_url?: string;
  driveFileUrl?: string;
  uploaded_at_ms?: number | string;
  uploadedAtMs?: number | string;
  updated_at_ms?: number | string;
  updatedAtMs?: number | string;
}

function parseBrand(raw: string | null | undefined): StudioBrand | null {
  const clean = String(raw ?? "").trim().toLowerCase();
  if (clean === "system_shapers" || clean === "system-shapers") return "system_shapers";
  if (clean === "pixel_cortex" || clean === "pixel-cortex") return "pixel_cortex";
  return null;
}

function sheetRowToInsight(raw: RawSheetInsightRow): PageInsightRow | null {
  const dateMatch = String(raw.date ?? "").trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (!dateMatch) return null;
  const date = dateMatch[1];
  const metric = String(raw.metric ?? "Views").trim() || "Views";
  const numVal = Number(raw.value);
  if (!Number.isFinite(numVal)) return null;
  const id = String(raw.id ?? "").trim() || `${date}::${metric.toLowerCase()}`;
  const uploadedAtMs = Number(raw.uploaded_at_ms ?? raw.uploadedAtMs) || 0;
  const updatedAtMs = Number(raw.updated_at_ms ?? raw.updatedAtMs) || 0;
  return {
    id,
    date,
    metric,
    value: numVal,
    sourceFile: String(raw.source_file ?? raw.sourceFile ?? "").trim(),
    driveFileUrl: String(raw.drive_file_url ?? raw.driveFileUrl ?? "").trim() || undefined,
    uploadedAtMs,
    updatedAtMs,
  };
}

function insightToSheetRow(row: PageInsightRow): RawSheetInsightRow {
  return {
    id: `${row.date}::${row.metric.trim().toLowerCase()}`,
    date: row.date,
    metric: row.metric.trim() || "Views",
    value: Number(row.value) || 0,
    source_file: row.sourceFile || "",
    drive_file_url: row.driveFileUrl || "",
    uploaded_at_ms: row.uploadedAtMs || Date.now(),
    updated_at_ms: row.updatedAtMs || Date.now(),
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

export async function GET(request: Request) {
  const authErr = await checkAuth();
  if (authErr) return authErr;

  const url = new URL(request.url);
  const brand = parseBrand(url.searchParams.get("brand"));
  if (!brand) {
    return NextResponse.json(
      { error: "Invalid brand. Expected 'system_shapers' or 'pixel_cortex'." },
      { status: 400 }
    );
  }

  const seeded = getSeededInsightsForBrand(brand);
  const webappUrl = process.env.TINIG_GSHEET_WEBAPP_URL?.trim();
  const secret = process.env.TINIG_GSHEET_SECRET?.trim();

  if (!webappUrl || !secret) {
    return NextResponse.json({
      ok: true,
      source: "seed",
      brand,
      rows: seeded,
    });
  }

  try {
    const sep = webappUrl.includes("?") ? "&" : "?";
    const endpoint = `${webappUrl}${sep}entity=insights&brand=${encodeURIComponent(
      brand
    )}&secret=${encodeURIComponent(secret)}`;

    const res = await fetch(endpoint, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`Sheet Web App HTTP ${res.status}`);
    }
    const payload = (await res.json()) as {
      ok?: boolean;
      rows?: RawSheetInsightRow[];
      error?: string;
    };
    if (!payload.ok || !Array.isArray(payload.rows)) {
      throw new Error(payload.error || "Invalid insights response from Google Sheet DB");
    }

    const mapped = payload.rows
      .map(sheetRowToInsight)
      .filter((r): r is PageInsightRow => r !== null);

    return NextResponse.json({
      ok: true,
      source: "gsheet",
      brand,
      rows: mapped.length > 0 ? mapped : seeded,
      emptyRemoteFallback: mapped.length === 0,
    });
  } catch (err) {
    return NextResponse.json({
      ok: true,
      source: "seed",
      brand,
      warning: err instanceof Error ? err.message : "Failed to reach Google Sheet DB",
      rows: seeded,
    });
  }
}

interface InsightsPostBody {
  brand?: string;
  action?: "upsert_many" | "delete_metric";
  metric?: string;
  rows?: PageInsightRow[];
  backupCsv?: {
    filename?: string;
    contentUtf8?: string;
  };
}

export async function POST(request: Request) {
  const authErr = await checkAuth();
  if (authErr) return authErr;

  let body: InsightsPostBody = {};
  try {
    body = (await request.json()) as InsightsPostBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const brand = parseBrand(body.brand);
  if (!brand) {
    return NextResponse.json(
      { ok: false, error: "Invalid brand. Expected 'system_shapers' or 'pixel_cortex'." },
      { status: 400 }
    );
  }

  const action = body.action === "delete_metric" ? "delete_metric" : "upsert_many";

  if (action === "upsert_many") {
    if (!Array.isArray(body.rows) || body.rows.length === 0) {
      return NextResponse.json({ ok: false, error: "No insight rows provided." }, { status: 400 });
    }
    if (body.rows.length > MAX_ROWS_PER_POST) {
      return NextResponse.json(
        { ok: false, error: `Too many rows (max ${MAX_ROWS_PER_POST}).` },
        { status: 413 }
      );
    }
    if (
      body.backupCsv?.contentUtf8 &&
      Buffer.byteLength(body.backupCsv.contentUtf8, "utf8") > MAX_BACKUP_CSV_BYTES
    ) {
      return NextResponse.json(
        { ok: false, error: "Backup CSV exceeds 1.5 MB limit." },
        { status: 413 }
      );
    }
  }

  const webappUrl = process.env.TINIG_GSHEET_WEBAPP_URL?.trim();
  const secret = process.env.TINIG_GSHEET_SECRET?.trim();

  if (!webappUrl || !secret) {
    return NextResponse.json({
      ok: true,
      persisted: "local_only",
      brand,
      updated: 0,
      inserted: Array.isArray(body.rows) ? body.rows.length : 0,
      driveBackedUp: false,
      driveFileUrl: "",
      driveWarning: "TINIG_GSHEET_WEBAPP_URL is not configured yet; saved locally in browser.",
    });
  }

  const outbound =
    action === "delete_metric"
      ? {
          secret,
          entity: "insights",
          action: "delete_metric",
          brand,
          metric: String(body.metric ?? "").trim(),
        }
      : {
          secret,
          entity: "insights",
          action: "upsert_many",
          brand,
          rows: (body.rows ?? []).map(insightToSheetRow),
          backup_csv: body.backupCsv?.contentUtf8
            ? {
                filename: String(body.backupCsv.filename || "insights.csv"),
                content_utf8: body.backupCsv.contentUtf8,
              }
            : undefined,
        };

  try {
    const res = await fetch(webappUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(outbound),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) {
      throw new Error(`Sheet Web App HTTP ${res.status}`);
    }

    const payload = (await res.json()) as {
      ok?: boolean;
      error?: string;
      updated?: number;
      inserted?: number;
      deleted?: number;
      count?: number;
      drive_backed_up?: boolean;
      drive_file_url?: string;
      drive_file_name?: string;
      drive_warning?: string;
    };

    if (!payload.ok) {
      throw new Error(payload.error || "Google Sheet DB write failed");
    }

    return NextResponse.json({
      ok: true,
      persisted: "gsheet",
      brand,
      updated: Number(payload.updated) || 0,
      inserted: Number(payload.inserted) || 0,
      deleted: Number(payload.deleted) || 0,
      count: Number(payload.count) || 0,
      driveBackedUp: Boolean(payload.drive_backed_up),
      driveFileUrl: String(payload.drive_file_url || ""),
      driveFileName: String(payload.drive_file_name || ""),
      driveWarning: String(payload.drive_warning || ""),
    });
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
