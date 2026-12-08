import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 262144) {
    return NextResponse.json({ error: "Request body exceeds the 256 KB limit." }, { status: 413 });
  }

  const publicId = request.headers.get("x-relayos-endpoint");
  const authorization = request.headers.get("authorization") ?? "";
  const secret = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";

  if (!publicId || !secret) {
    return NextResponse.json(
      { error: "Provide x-relayos-endpoint and a Bearer endpoint secret." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 262144) {
      return NextResponse.json({ error: "Request body exceeds the 256 KB limit." }, { status: 413 });
    }
    body = JSON.parse(rawBody) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const eventType = typeof body.event_type === "string" ? body.event_type.trim() : "";
  const payload = body.payload === undefined ? {} : body.payload;
  if (!eventType || typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return NextResponse.json(
      { error: "event_type is required and payload must be a JSON object." },
      { status: 400 }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: "Event ingestion is not configured." }, { status: 503 });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.rpc("ingest_event", {
    _public_id: publicId,
    _secret: secret,
    _event_type: eventType,
    _source: typeof body.source === "string" ? body.source.trim() || null : null,
    _correlation_id: typeof body.correlation_id === "string" ? body.correlation_id.trim() || null : null,
    _external_event_id: typeof body.external_event_id === "string" ? body.external_event_id.trim() || null : null,
    _payload: payload,
  });

  if (error) {
    const unauthorized = error.code === "28000" || error.message.includes("Invalid endpoint credentials");
    return NextResponse.json(
      { error: unauthorized ? "Invalid endpoint credentials." : error.message },
      { status: unauthorized ? 401 : 400 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "This endpoint has reached its limit of 120 events per minute. Try again shortly." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  return NextResponse.json({ accepted: true, event_id: data }, { status: 202 });
}
