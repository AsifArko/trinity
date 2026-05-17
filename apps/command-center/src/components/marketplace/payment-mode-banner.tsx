import Link from "next/link";
import { CreditCard, HelpCircle, Zap } from "lucide-react";
import { isStripeConfigured } from "@trinity/commerce";

export function PaymentModeBanner() {
  const stripe = isStripeConfigured();

  return (
    <div
      className={
        stripe
          ? "flex flex-col gap-3 rounded-2xl border border-accent-muted/30 bg-accent-soft/25 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          : "flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning-soft/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <div className="flex items-start gap-3">
        {stripe ? (
          <CreditCard className="h-5 w-5 shrink-0 text-accent" strokeWidth={1.5} />
        ) : (
          <Zap className="h-5 w-5 shrink-0 text-warning" strokeWidth={1.5} />
        )}
        <div className="text-sm">
          <p className="font-semibold text-ink">
            {stripe
              ? "Checkout happens on Stripe"
              : "Demo payments — no Stripe keys"}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
            {stripe
              ? "Subscribe opens checkout.stripe.com, then returns here. No card form lives inside Trinity."
              : "Subscribe skips payment and activates instantly. Add STRIPE_SECRET_KEY for real checkout."}
          </p>
        </div>
      </div>
      <Link
        href="/help#payments"
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink-secondary shadow-sm hover:text-ink"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        How payments work
      </Link>
    </div>
  );
}
