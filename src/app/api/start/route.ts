import { NextRequest, NextResponse } from "next/server";
import { startService } from "@/lib/migpt-service";
import type { MiGPTConfig } from "@/types/config";

export const maxDuration = 300; // Vercel Pro: up to 5 min

export async function POST(req: NextRequest) {
  try {
    const config: MiGPTConfig = await req.json();

    // Basic validation
    if (!config.speaker?.userId || !config.speaker?.did) {
      return NextResponse.json({ error: "缺少小米账号信息" }, { status: 400 });
    }
    if (!config.speaker?.password && !config.speaker?.passToken) {
      return NextResponse.json({ error: "请填写密码或 passToken" }, { status: 400 });
    }
    if (!config.openai?.apiKey) {
      return NextResponse.json({ error: "缺少 API Key" }, { status: 400 });
    }

    const status = await startService(config);
    return NextResponse.json(status);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
