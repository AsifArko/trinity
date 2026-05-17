"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Check,
  ExternalLink,
  MessageSquare,
  Star,
  Zap,
} from "lucide-react";
import type { MarketplaceListing } from "@trinity/shared";
import { formatUsd } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { CheckoutDialog } from "./checkout-dialog";

export function ListingCard({ listing }: { listing: MarketplaceListing }) {
  const [email, setEmail] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openCheckout() {
    if (!email.trim()) {
      setError("Enter your email to continue");
      return;
    }
    setError(null);
    setCheckoutOpen(true);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] transition-all hover:border-border-strong hover:shadow-[var(--shadow-elevated)]">
      <div className="border-b border-border bg-gradient-to-br from-canvas-subtle/80 to-surface px-6 py-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-surface shadow-sm">
            <Zap className="h-5 w-5" strokeWidth={1.75} />
          </div>
          {listing.featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-dark">
              <Star className="h-3 w-3 fill-accent text-accent" />
              Featured
            </span>
          ) : (
            <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[10px] font-medium text-ink-muted">
              Live
            </span>
          )}
        </div>
        <h3 className="mt-4 text-lg font-semibold text-ink">{listing.name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
          {listing.description}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-md bg-canvas-subtle px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-ink-muted">
            AI agent
          </span>
          <span className="rounded-md bg-canvas-subtle px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-ink-muted">
            {listing.billing}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline gap-1">
          <p className="tabular-nums text-3xl font-semibold text-ink">
            {formatUsd(listing.priceUsd)}
          </p>
          <span className="text-sm text-ink-muted">/ {listing.billing}</span>
        </div>
        <ul className="mt-4 space-y-2 text-xs text-ink-secondary">
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 shrink-0 text-success" />
            Stripe checkout · cancel anytime
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 shrink-0 text-success" />
            Chat runtime at /use/{listing.slug}
          </li>
        </ul>

        <label className="label-caps mt-6 mb-2 block" htmlFor={`email-${listing.id}`}>
          Customer email
        </label>
        <input
          id={`email-${listing.id}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="buyer@company.com"
          className="input-premium"
        />
        <button
          type="button"
          onClick={openCheckout}
          className="btn-primary mt-3 w-full"
        >
          Subscribe
        </button>
        <CheckoutDialog
          listing={listing}
          email={email}
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
        />
        {error ? (
          <p className="mt-2 rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 border-t border-border pt-5">
          <Link
            href={`/use/${listing.slug}`}
            target="_blank"
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl border border-border py-2.5 text-xs font-semibold text-ink-secondary transition-colors",
              "hover:border-border-strong hover:bg-canvas-subtle hover:text-ink",
            )}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Preview customer experience
            <ExternalLink className="h-3 w-3 opacity-50" />
          </Link>
          <p className="text-center text-[10px] text-ink-faint">
            Operator view: you’re simulating what buyers see after payment
          </p>
        </div>
      </div>
    </article>
  );
}
