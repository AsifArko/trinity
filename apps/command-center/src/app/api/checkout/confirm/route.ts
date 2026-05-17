import { confirmCheckoutSession } from "@trinity/commerce";
import { NextResponse } from "next/server";
import { getTrinityState, setTrinityState } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessionId = String(body.sessionId ?? "").trim();

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 },
      );
    }

    const state = await getTrinityState();
    const { nextState, alreadyRecorded } = await confirmCheckoutSession(
      state,
      sessionId,
    );

    if (!alreadyRecorded) {
      await setTrinityState(nextState);
    }

    const sub = nextState.subscriptions.find(
      (s) => s.stripeSessionId === sessionId,
    );
    const listing = sub
      ? nextState.listings.find((l) => l.id === sub.listingId)
      : undefined;

    return NextResponse.json({
      ok: true,
      alreadyRecorded,
      subscription: sub
        ? {
            agentId: sub.agentId,
            customerEmail: sub.customerEmail,
            listingId: sub.listingId,
            slug: listing?.slug,
          }
        : null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not confirm checkout";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
