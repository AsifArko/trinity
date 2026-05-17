import { runAgentChat } from "@trinity/ai";
import { findAgentSpec } from "@trinity/factory";
import type { ChatMessage } from "@trinity/shared";
import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const messages = body.messages as ChatMessage[];

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 },
      );
    }

    const state = await getTrinityState();
    const { assertOperational } = await import("@trinity/guard");
    assertOperational(state);
    const agent = state.agents.find((a) => a.id === id);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const spec = findAgentSpec(state, id);
    if (!spec) {
      return NextResponse.json(
        { error: "Agent runtime spec not found" },
        { status: 404 },
      );
    }

    const result = await runAgentChat(spec.systemPrompt, messages);

    return NextResponse.json({
      reply: result.reply,
      mode: result.mode,
      agentId: id,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Chat request failed";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
