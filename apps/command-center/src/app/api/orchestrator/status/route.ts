import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function GET() {
  const state = await getTrinityState();
  return NextResponse.json({
    ...state.orchestrator,
    lastRun: state.lastRun ?? null,
    killSwitch: process.env.TRINITY_KILL_SWITCH === "true",
    claudeConfigured: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
    storage: process.env.MONGODB_URI?.trim() ? "mongodb" : "memory",
  });
}
