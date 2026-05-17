"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

type ConfirmState =
  | { status: "loading" }
  | { status: "ok"; email: string; slug?: string; demo?: boolean }
  | { status: "error"; message: string };

function SuccessContent() {
  const params = useSearchParams();
  const [state, setState] = useState<ConfirmState>({ status: "loading" });

  useEffect(() => {
    const demo = params.get("demo");
    const listingId = params.get("listing_id");
    const email = params.get("email");
    const sessionId = params.get("session_id");

    async function run() {
      if (demo === "1" && listingId && email) {
        const res = await fetch("/api/marketplace/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            listingId,
            customerEmail: decodeURIComponent(email),
            sessionId,
          }),
        });
        if (!res.ok) {
          setState({ status: "error", message: "Demo activation failed" });
          return;
        }
        const data = await res.json();
        setState({
          status: "ok",
          email: decodeURIComponent(email),
          slug: data.slug,
          demo: true,
        });
        return;
      }

      if (sessionId) {
        const res = await fetch("/api/checkout/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();
        if (!res.ok) {
          setState({
            status: "error",
            message: data.error ?? "Could not confirm payment",
          });
          return;
        }
        setState({
          status: "ok",
          email: data.subscription?.customerEmail ?? "",
          slug: data.subscription?.slug,
          demo: false,
        });
        return;
      }

      setState({
        status: "error",
        message: "Missing checkout session. Return to the marketplace and try again.",
      });
    }

    run().catch(() =>
      setState({ status: "error", message: "Network error confirming payment" }),
    );
  }, [params]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-8 py-16">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-elevated)]">
        <div className="border-b border-border bg-gradient-to-b from-success-soft/50 to-surface px-8 py-10 text-center">
          {state.status === "loading" ? (
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-accent" />
          ) : state.status === "ok" ? (
            <CheckCircle2
              className="mx-auto h-12 w-12 text-success"
              strokeWidth={1.5}
            />
          ) : null}
          <h1 className="mt-6 text-2xl font-semibold text-ink">
            {state.status === "loading"
              ? "Activating your subscription…"
              : state.status === "ok"
                ? "You're subscribed"
                : "Something went wrong"}
          </h1>
        </div>

        <div className="px-8 py-8">
          {state.status === "loading" ? (
            <p className="text-center text-sm text-ink-muted">
              Recording payment and unlocking agent access…
            </p>
          ) : null}

          {state.status === "ok" ? (
            <div className="space-y-4 text-sm leading-relaxed text-ink-secondary">
              <p>
                Payment confirmed. Use the{" "}
                <strong className="text-ink">same email</strong> you entered at
                checkout to chat with the agent:
              </p>
              <p className="rounded-xl border border-border bg-canvas-subtle/60 px-4 py-3 font-medium text-ink">
                {state.email}
              </p>
              <p className="text-xs text-ink-muted">
                Trinity stores this email as your subscription key — no separate
                password. Open the agent runtime, paste the email, and start
                chatting.
              </p>
            </div>
          ) : null}

          {state.status === "error" ? (
            <p className="text-center text-sm text-danger">{state.message}</p>
          ) : null}

          <div className="mt-8 flex flex-col gap-3">
            {state.status === "ok" && state.slug ? (
              <Link
                href={`/use/${state.slug}`}
                className="btn-primary w-full justify-center"
              >
                Open agent — start chatting
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link href="/marketplace" className="btn-ghost w-full justify-center">
              Back to marketplace
            </Link>
            {state.status === "ok" ? (
              <Link
                href="/help#payments"
                className="text-center text-xs font-semibold text-accent hover:text-accent-dark"
              >
                How subscriptions work →
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MarketplaceSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
