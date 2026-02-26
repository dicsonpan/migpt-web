import { NextResponse } from "next/server";
import { getStatus, tryAutoStart } from "@/lib/migpt-service";

export const dynamic = "force-dynamic";

export async function GET() {
  tryAutoStart();
  const status = getStatus();
  return NextResponse.json(status);
}
