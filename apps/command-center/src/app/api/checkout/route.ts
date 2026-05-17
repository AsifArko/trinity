import { createCheckoutSession } from "@trinity/commerce";
import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { listingId, customerEmail } = body;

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

    if (!listing.published) {
      return NextResponse.json(
        { error: "This agent is not published yet" },
        { status: 400 },
      );
    }

    const base =
      process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

    const checkout = await createCheckoutSession({
      listing,
      customerEmail: String(customerEmail),
      successUrl: `${base}/marketplace/success`,
      cancelUrl: `${base}/marketplace`,
    });

    return NextResponse.json(checkout);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
