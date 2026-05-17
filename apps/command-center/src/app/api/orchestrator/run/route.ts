import { runAutonomyCycle } from "@trinity/orchestrator";
import { NextResponse } from "next/server";
import { getTrinityState, patchTrinityState } from "@/lib/store";

export async function POST() {
  try {
    const current = await getTrinityState();
    const { status, result } = await runAutonomyCycle(current);

    const next = await patchTrinityState({
      orchestrator: status,
      lastRun: result,
    });

    return NextResponse.json({
      orchestrator: next.orchestrator,
      lastRun: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Orchestrator run failed";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
