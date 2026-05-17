import Link from "next/link";
import {
  CreditCard,
  ExternalLink,
  Rocket,
  Store,
  TestTube2,
} from "lucide-react";

const steps = [
  {
    icon: TestTube2,
    title: "Build & test",
    body: "Create in Forge, chat in Fleet, fix the prompt until it’s useful.",
    href: "/forge",
    cta: "Forge",
  },
  {
    icon: Rocket,
    title: "Publish listing",
    body: "On the agent page, click Publish — sets price and makes it sellable.",
    href: "/fleet",
    cta: "Fleet",
  },
  {
    icon: Store,
    title: "Customers subscribe",
    body: "They pay here (Stripe). You keep revenue minus AI + infra costs.",
    href: "/marketplace",
    cta: "This page",
  },
  {
    icon: CreditCard,
    title: "They use the agent",
    body: "After checkout, they chat at /use/your-slug with their email.",
    href: "/use/shopify-returns",
    cta: "Example runtime",
    external: true,
  },
];

export function SellPathGuide() {
  return (
    <div className="rounded-2xl border border-border bg-gradient-to-br from-surface via-surface to-accent-soft/30 p-6 shadow-[var(--shadow-soft)] lg:p-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-dark">
          How you make money
        </p>
        <h2 className="mt-2 text-lg font-semibold text-ink">
          This is your storefront — not a demo catalog
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Trinity lists agents you publish. Customers subscribe with Stripe
          (test mode locally). Revenue and costs show up in Ledger. You control
          pricing when you publish from Fleet.
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="flex flex-col rounded-xl border border-border/80 bg-surface/90 p-4 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-surface">
                <step.icon className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="text-[10px] font-bold text-ink-faint">
                STEP {i + 1}
              </span>
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">{step.title}</p>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-ink-muted">
              {step.body}
            </p>
            <Link
              href={step.href}
              target={step.external ? "_blank" : undefined}
              rel={step.external ? "noopener noreferrer" : undefined}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-dark"
            >
              {step.cta}
              {step.external ? (
                <ExternalLink className="h-3 w-3" />
              ) : null}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
