import { runAgentChat } from "@trinity/ai";
import { hasActiveEntitlement, findListingBySlug } from "@trinity/commerce";
import { findAgentSpec } from "@trinity/factory";
import { assertOperational } from "@trinity/guard";
import type { ChatMessage } from "@trinity/shared";
import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const email = String(body.email ?? "").trim();
    const messages = body.messages as ChatMessage[];

    if (!email || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "email and messages are required" },
        { status: 400 },
      );
    }

    const state = await getTrinityState();
    assertOperational(state);
    const listing = findListingBySlug(state, slug);
    if (!listing) {
      return NextResponse.json(
        { error: "Agent not found or not published" },
        { status: 404 },
      );
    }

    if (!hasActiveEntitlement(state, email, listing.agentId)) {
      return NextResponse.json(
        {
          error: "Active subscription required",
          checkoutUrl: `/marketplace`,
        },
        { status: 402 },
      );
    }

    const spec = findAgentSpec(state, listing.agentId);
    if (!spec) {
      return NextResponse.json(
        { error: "Agent runtime unavailable" },
        { status: 503 },
      );
    }

    const result = await runAgentChat(spec.systemPrompt, messages);

    return NextResponse.json({
      reply: result.reply,
      mode: result.mode,
      agent: listing.name,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat failed";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
