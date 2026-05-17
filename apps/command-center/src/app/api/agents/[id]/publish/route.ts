import { publishAgent } from "@trinity/factory";
import { NextResponse } from "next/server";
import { getTrinityState, setTrinityState } from "@/lib/store";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const state = await getTrinityState();
  const { result, nextState } = publishAgent(state, id);

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  await setTrinityState(nextState);

  return NextResponse.json({
    agent: result.agent,
    listing: nextState.listings.find((l) => l.agentId === id),
  });
}
