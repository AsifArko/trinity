"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  ExternalLink,
  Loader2,
  Shield,
  X,
} from "lucide-react";
import type { MarketplaceListing } from "@trinity/shared";
import { formatUsd } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface CheckoutDialogProps {
  listing: MarketplaceListing;
  email: string;
  open: boolean;
  onClose: () => void;
}

export function CheckoutDialog({
  listing,
  email,
  open,
  onClose,
}: CheckoutDialogProps) {
  const [mode, setMode] = useState<"stripe" | "demo" | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch("/api/checkout/status")
      .then((r) => r.json())
      .then((d) => setMode(d.mode === "stripe" ? "stripe" : "demo"))
      .catch(() => setMode("demo"));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function continueToCheckout() {
    setRedirecting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          customerEmail: email.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
      setRedirecting(false);
    }
  }

  if (!open) return null;

  const isStripe = mode === "stripe";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-elevated)]">
        <div className="flex items-start justify-between border-b border-border bg-gradient-to-b from-canvas-subtle to-surface px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-dark">
              Checkout
            </p>
            <h2 id="checkout-title" className="mt-1 text-lg font-semibold text-ink">
              {listing.name}
            </h2>
            <p className="mt-0.5 text-sm text-ink-muted">
              {formatUsd(listing.priceUsd)} / {listing.billing}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-6">
          <div className="rounded-xl border border-border bg-canvas-subtle/50 px-4 py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Subscription email
            </p>
            <p className="mt-1 text-sm font-medium text-ink">{email}</p>
            <p className="mt-2 text-xs text-ink-muted">
              Used to unlock the agent after payment — enter the same email at{" "}
              <span className="font-medium">/use/{listing.slug}</span>
            </p>
          </div>

          {mode === null ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-6 w-6 animate-spin text-accent" />
            </div>
          ) : (
            <div
              className={cn(
                "flex gap-3 rounded-xl border p-4",
                isStripe
                  ? "border-accent-muted/40 bg-accent-soft/30"
                  : "border-warning/30 bg-warning-soft/50",
              )}
            >
              {isStripe ? (
                <CreditCard className="h-5 w-5 shrink-0 text-accent" />
              ) : (
                <Shield className="h-5 w-5 shrink-0 text-warning" />
              )}
              <div className="text-sm leading-relaxed">
                {isStripe ? (
                  <>
                    <p className="font-semibold text-ink">
                      You&apos;ll go to Stripe&apos;s checkout page
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Trinity does not host card forms. Stripe opens at{" "}
                      <span className="font-medium">checkout.stripe.com</span>,
                      then returns you here when payment succeeds.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-ink">Demo mode</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      No Stripe keys detected — you&apos;ll skip payment and
                      activate instantly for testing.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {error ? (
            <p className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            disabled={redirecting || mode === null}
            onClick={continueToCheckout}
            className="btn-primary w-full"
          >
            {redirecting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Redirecting…
              </>
            ) : isStripe ? (
              <>
                Continue to Stripe
                <ExternalLink className="h-4 w-4" />
              </>
            ) : (
              "Activate demo subscription"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
