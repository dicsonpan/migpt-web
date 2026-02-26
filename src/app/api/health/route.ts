import { NextResponse } from "next/server";
import { getStatus, tryAutoStart } from "@/lib/migpt-service";

export const dynamic = "force-dynamic";

export async function GET() {
  // Trigger auto-start on first health check if env vars are set
  tryAutoStart();

  const status = getStatus();
  return NextResponse.json({
    ok: true,
    running: status.running,
    uptime: status.startedAt
      ? Date.now() - new Date(status.startedAt).getTime()
      : 0,
  });
}
