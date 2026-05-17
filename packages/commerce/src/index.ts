import Stripe from "stripe";
import type { MarketplaceListing, Subscription, TrinityState } from "@trinity/shared";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  return new Stripe(key);
}

export interface CheckoutInput {
  listing: MarketplaceListing;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutResult {
  mode: "stripe" | "demo";
  url: string;
  sessionId: string;
}

export async function createCheckoutSession(
  input: CheckoutInput,
): Promise<CheckoutResult> {
  const { listing, customerEmail, successUrl, cancelUrl } = input;

  if (!isStripeConfigured()) {
    const sessionId = `demo_cs_${Date.now()}`;
    const url = `${successUrl}?session_id=${sessionId}&demo=1&listing_id=${listing.id}&email=${encodeURIComponent(customerEmail)}`;
    return { mode: "demo", url, sessionId };
  }

  const stripe = getStripe();
  const isSubscription = listing.billing === "monthly";

  const session = await stripe.checkout.sessions.create({
    mode: isSubscription ? "subscription" : "payment",
    customer_email: customerEmail,
    success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl,
    metadata: {
      listingId: listing.id,
      agentId: listing.agentId,
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(listing.priceUsd * 100),
          product_data: {
            name: listing.name,
            description: listing.description,
          },
          ...(isSubscription
            ? { recurring: { interval: "month" } }
            : {}),
        },
      },
    ],
  });

  if (!session.url) {
    throw new Error("Stripe did not return a checkout URL");
  }

  return {
    mode: "stripe",
    url: session.url,
    sessionId: session.id,
  };
}

export function recordSubscription(
  state: TrinityState,
  input: {
    listingId: string;
    agentId: string;
    customerEmail: string;
    stripeSessionId: string;
    stripeSubscriptionId?: string;
    demo?: boolean;
  },
): TrinityState {
  const listing = state.listings.find((l) => l.id === input.listingId);
  const price = listing?.priceUsd ?? 0;

  const subscription: Subscription = {
    id: `sub_${Date.now()}`,
    listingId: input.listingId,
    agentId: input.agentId,
    customerEmail: input.customerEmail,
    stripeSessionId: input.stripeSessionId,
    stripeSubscriptionId: input.stripeSubscriptionId,
    status: input.demo ? "demo" : "active",
    createdAt: new Date().toISOString(),
  };

  const agents = state.agents.map((a) => {
    if (a.id !== input.agentId) return a;
    const revenueUsd = a.revenueUsd + price;
    const costUsd = a.costUsd + price * 0.15;
    const marginPercent =
      revenueUsd > 0 ? ((revenueUsd - costUsd) / revenueUsd) * 100 : 0;
    return {
      ...a,
      revenueUsd,
      costUsd,
      marginPercent,
      activeUsers: a.activeUsers + 1,
      updatedAt: new Date().toISOString(),
    };
  });

  const ledger = {
    ...state.ledger,
    revenueMtdUsd: state.ledger.revenueMtdUsd + price,
    marginMtdUsd: state.ledger.marginMtdUsd + price * 0.85,
    marginPercent:
      state.ledger.revenueMtdUsd + price > 0
        ? ((state.ledger.marginMtdUsd + price * 0.85) /
            (state.ledger.revenueMtdUsd + price)) *
          100
        : state.ledger.marginPercent,
  };

  return {
    ...state,
    agents,
    ledger,
    subscriptions: [...state.subscriptions, subscription],
  };
}

export function hasActiveEntitlement(
  state: TrinityState,
  customerEmail: string,
  agentId: string,
): boolean {
  const email = customerEmail.toLowerCase().trim();
  return state.subscriptions.some(
    (s) =>
      s.agentId === agentId &&
      s.customerEmail.toLowerCase() === email &&
      (s.status === "active" || s.status === "demo"),
  );
}

export function findListingBySlug(
  state: TrinityState,
  slug: string,
): MarketplaceListing | undefined {
  return state.listings.find((l) => l.slug === slug && l.published);
}

export async function confirmCheckoutSession(
  state: TrinityState,
  sessionId: string,
): Promise<{ nextState: TrinityState; alreadyRecorded: boolean }> {
  const existing = state.subscriptions.some(
    (s) => s.stripeSessionId === sessionId,
  );
  if (existing) {
    return { nextState: state, alreadyRecorded: true };
  }

  if (sessionId.startsWith("demo_cs_")) {
    return { nextState: state, alreadyRecorded: false };
  }

  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured");
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.status !== "complete") {
    throw new Error("Checkout session is not complete");
  }

  const listingId = session.metadata?.listingId;
  const agentId = session.metadata?.agentId;
  const email =
    session.customer_email ??
    session.customer_details?.email ??
    "";

  if (!listingId || !agentId || !email) {
    throw new Error("Checkout session is missing subscription metadata");
  }

  const nextState = recordSubscription(state, {
    listingId,
    agentId,
    customerEmail: email,
    stripeSessionId: session.id,
    stripeSubscriptionId:
      typeof session.subscription === "string"
        ? session.subscription
        : undefined,
  });

  return { nextState, alreadyRecorded: false };
}

export function verifyStripeWebhook(
  payload: string,
  signature: string,
): Stripe.Event {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  }
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(payload, signature, secret);
}
