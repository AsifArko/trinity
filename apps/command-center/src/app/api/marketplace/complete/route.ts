import { recordSubscription } from "@trinity/commerce";
import { NextResponse } from "next/server";
import { getTrinityState, setTrinityState } from "@/lib/store";

/** Demo checkout completion (when Stripe keys are not configured). */
export async function POST(request: Request) {
  const body = await request.json();
  const { listingId, customerEmail, sessionId } = body;

  if (!listingId || !customerEmail) {
    return NextResponse.json(
      { error: "listingId and customerEmail are required" },
      { status: 400 },
    );
  }

  const state = await getTrinityState();
  const listing = state.listings.find((l) => l.id === listingId);
  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const next = recordSubscription(state, {
    listingId,
    agentId: listing.agentId,
    customerEmail: String(customerEmail),
    stripeSessionId: sessionId ?? `demo_${Date.now()}`,
    demo: true,
  });

  await setTrinityState(next);

  return NextResponse.json({
    ok: true,
    slug: listing.slug,
    customerEmail: String(customerEmail),
  });
}
