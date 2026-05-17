import { BookOpen } from "lucide-react";
import { Header } from "@/components/shell/header";
import { HelpView } from "@/components/help/help-view";
import { isStripeConfigured } from "@trinity/commerce";

export default function HelpPage() {
  const paymentMode = isStripeConfigured() ? "stripe" : "demo";

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Help"
        subtitle="How Trinity works — payments, selling, and troubleshooting"
      />
      <div className="flex-1 p-8">
        <div className="mb-10 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-surface via-surface to-accent-soft/25 p-8 shadow-[var(--shadow-card)] lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-surface shadow-sm">
                <BookOpen className="h-6 w-6" strokeWidth={1.5} />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-ink">
                Everything in one place
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Trinity builds agents, sells them on your marketplace, and
                unlocks chat for paying customers. Start with Payments if
                checkout confused you — there is no card form inside this app by
                design.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 rounded-xl border border-border bg-surface/80 p-4 text-xs">
              <p className="font-semibold text-ink">Quick test (5 min)</p>
              <p className="text-ink-muted">
                Forge → Fleet → Publish → Marketplace → Subscribe → /use/slug
              </p>
              <p className="mt-2 border-t border-border pt-2 text-ink-faint">
                Payments:{" "}
                <span className="font-medium text-ink">
                  {paymentMode === "stripe" ? "Stripe checkout" : "Demo mode"}
                </span>
              </p>
            </div>
          </div>
        </div>

        <HelpView paymentMode={paymentMode} />
      </div>
    </div>
  );
}
