import { recordSubscription, verifyStripeWebhook } from "@trinity/commerce";
import { NextResponse } from "next/server";
import { getTrinityState, setTrinityState } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing stripe-signature" },
        { status: 400 },
      );
    }

    const event = verifyStripeWebhook(payload, signature);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const listingId = session.metadata?.listingId;
      const agentId = session.metadata?.agentId;
      const email = session.customer_email ?? session.customer_details?.email;

      if (listingId && agentId && email) {
        const state = await getTrinityState();
        const next = recordSubscription(state, {
          listingId,
          agentId,
          customerEmail: email,
          stripeSessionId: session.id,
          stripeSubscriptionId:
            typeof session.subscription === "string"
              ? session.subscription
              : undefined,
        });
        await setTrinityState(next);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Webhook error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
