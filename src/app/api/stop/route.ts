import { NextResponse } from "next/server";
import { stopService } from "@/lib/migpt-service";

export async function POST() {
  const status = stopService();
  return NextResponse.json(status);
}
