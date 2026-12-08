import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "RelayOS",
    version: "0.1.0",
    stage: "event-ingestion",
    capabilities: {
      workspaceAuthentication: true,
      workspaceCreation: true,
      endpointManagement: true,
      eventIngestion: true,
      workflowMonitoring: false,
      automatedRecovery: false,
    },
  });
}
