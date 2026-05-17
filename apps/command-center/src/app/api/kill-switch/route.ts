import { NextResponse } from "next/server";
import { getTrinityState, setTrinityState } from "@/lib/store";

export async function GET() {
  const state = await getTrinityState();
  return NextResponse.json({
    active: state.settings.killSwitch,
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const active = Boolean(body.active);

  const state = await getTrinityState();
  const next = await setTrinityState({
    ...state,
    settings: { ...state.settings, killSwitch: active },
    orchestrator: {
      ...state.orchestrator,
      isRunning: !active && state.settings.autonomyEnabled,
    },
  });

  return NextResponse.json({ active: next.settings.killSwitch });
}
