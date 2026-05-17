import { isStripeConfigured } from "@trinity/commerce";
import { NextResponse } from "next/server";

export async function GET() {
  const stripe = isStripeConfigured();
  return NextResponse.json({
    mode: stripe ? "stripe" : "demo",
    checkoutHost: stripe
      ? "checkout.stripe.com"
      : "trinity (demo — no card required)",
    envLoaded: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
    hint: stripe
      ? undefined
      : "Add STRIPE_SECRET_KEY to trinity/.env.local at the repo root, then restart npm run dev.",
  });
}
