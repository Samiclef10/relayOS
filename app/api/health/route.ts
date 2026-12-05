import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "RelayOS",
    version: "0.1.0",
    stage: "foundation",
    backend: "database schema initialized; authentication setup pending",
  });
}
