import { runAutonomyTick } from "@trinity/autonomy";
import { NextResponse } from "next/server";
import { getTrinityState, setTrinityState } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const state = await getTrinityState();
    const result = await runAutonomyTick(state);
    await setTrinityState(result.state);

    return NextResponse.json({
      ok: true,
      halted: result.halted,
      reason: result.reason,
      pipelinesProcessed: result.pipelinesProcessed,
      orchestratorRan: result.orchestratorRan,
      agentCreated: result.agentCreated,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Tick failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return POST(request);
}
