"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  CreditCard,
  Factory,
  Layers,
  Mail,
  Store,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "payments", label: "Payments & email" },
  { id: "sell", label: "Selling agents" },
  { id: "pages", label: "Every page" },
  { id: "stripe-local", label: "Stripe locally" },
  { id: "faq", label: "FAQ" },
] as const;

function FlowStep({
  n,
  title,
  body,
}: {
  n: number;
  title: string;
  body: string;
}) {
  return (
    <div className="flex gap-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-sm font-semibold text-surface">
        {n}
      </span>
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">{body}</p>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  children,
  defaultOpen = false,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === `#${id}`) {
      setOpen(true);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  }, [id]);

  return (
    <section
      id={id}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-canvas-subtle/40"
      >
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border px-6 pb-6 pt-2 text-sm leading-relaxed text-ink-secondary">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HelpView({ paymentMode }: { paymentMode: "stripe" | "demo" }) {
  const [active, setActive] = useState<string>("overview");

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && NAV.some((n) => n.id === hash)) {
      setActive(hash);
    }
  }, []);

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
      <nav className="lg:w-52 lg:shrink-0">
        <div className="lg:sticky lg:top-8">
          <p className="label-caps mb-3 hidden lg:block">On this page</p>
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
            {NAV.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setActive(item.id)}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-xs font-medium transition-colors lg:text-sm",
                    active === item.id
                      ? "bg-accent-soft text-accent-dark"
                      : "text-ink-muted hover:bg-canvas-subtle hover:text-ink",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className="min-w-0 flex-1 space-y-4">
        <Section id="overview" title="What Trinity is" defaultOpen>
          <p>
            Trinity is your <strong className="text-ink">operator console</strong>{" "}
            for running a small AI-agent business. You build agents, publish them
            on <em>your</em> marketplace, accept payments, and customers chat with
            agents you host.
          </p>
          <p className="mt-4">
            It is not a public app store — only agents you publish appear for
            sale. You control pricing, policy, and operations from this dashboard.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { icon: Factory, label: "Forge", href: "/forge" },
              { icon: Layers, label: "Fleet", href: "/fleet" },
              { icon: Store, label: "Marketplace", href: "/marketplace" },
              { icon: Wallet, label: "Ledger", href: "/ledger" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl border border-border bg-canvas-subtle/40 px-4 py-3 text-sm font-medium text-ink hover:border-border-strong hover:bg-surface"
              >
                <item.icon className="h-4 w-4 text-accent" strokeWidth={1.5} />
                {item.label}
                <span className="ml-auto text-ink-faint">→</span>
              </Link>
            ))}
          </div>
        </Section>

        <Section id="payments" title="How customers pay (and why there is no checkout page here)" defaultOpen>
          <p className="rounded-xl border border-accent-muted/30 bg-accent-soft/40 px-4 py-3 text-xs text-ink-secondary">
            Current mode:{" "}
            <strong className="text-ink">
              {paymentMode === "stripe" ? "Stripe (live checkout)" : "Demo (no card)"}
            </strong>
          </p>

          <p className="mt-4">
            Trinity does <strong className="text-ink">not</strong> embed a credit-card
            form in this app. When a customer clicks Subscribe, they are sent to{" "}
            {paymentMode === "stripe" ? (
              <strong className="text-ink">Stripe Hosted Checkout</strong>
            ) : (
              <strong className="text-ink">a demo success page</strong>
            )}{" "}
            — that is intentional (PCI compliance and security).
          </p>

          <div className="mt-6 space-y-4 rounded-xl border border-border bg-canvas-subtle/30 p-5">
            <FlowStep
              n={1}
              title="Customer enters email on Marketplace"
              body="This email becomes their subscription identity — not a login password."
            />
            <FlowStep
              n={2}
              title="Subscribe → confirmation dialog"
              body="Explains that checkout happens on Stripe (or demo mode skips payment)."
            />
            <FlowStep
              n={3}
              title="Redirect to checkout"
              body={
                paymentMode === "stripe"
                  ? "Browser opens checkout.stripe.com. Customer pays with card."
                  : "Browser goes straight to /marketplace/success — no card needed."
              }
            />
            <FlowStep
              n={4}
              title="Return to Trinity success page"
              body="Subscription is saved. Revenue appears in Ledger."
            />
            <FlowStep
              n={5}
              title="Customer opens /use/{agent-slug}"
              body="They enter the SAME email. Trinity checks subscriptions and allows chat."
            />
          </div>

          <div className="mt-6 flex gap-3 rounded-xl border border-border p-4">
            <Mail className="h-5 w-5 shrink-0 text-accent" />
            <div className="text-xs">
              <p className="font-semibold text-ink">Why email?</p>
              <p className="mt-1 text-ink-muted">
                Subscriptions are keyed by{" "}
                <code className="rounded bg-canvas-subtle px-1 py-0.5 text-[11px]">
                  customerEmail + agentId
                </code>
                . No separate accounts yet — the email proves they paid.
              </p>
            </div>
          </div>
        </Section>

        <Section id="sell" title="How to sell an agent">
          <ol className="list-decimal space-y-3 pl-5 text-sm">
            <li>
              <Link href="/forge" className="font-medium text-accent hover:text-accent-dark">
                Forge
              </Link>{" "}
              — create agent (name + description).
            </li>
            <li>
              Wait for pipeline or open{" "}
              <Link href="/fleet" className="font-medium text-accent hover:text-accent-dark">
                Fleet
              </Link>{" "}
              — test chat until answers are good.
            </li>
            <li>
              <strong className="text-ink">Publish to marketplace</strong> on the
              agent page — sets price and listing.
            </li>
            <li>
              Listing appears on{" "}
              <Link href="/marketplace" className="font-medium text-accent hover:text-accent-dark">
                Marketplace
              </Link>
              . Share that URL with buyers.
            </li>
            <li>
              Track revenue in{" "}
              <Link href="/ledger" className="font-medium text-accent hover:text-accent-dark">
                Ledger
              </Link>
              .
            </li>
          </ol>
        </Section>

        <Section id="pages" title="What each page does">
          <ul className="space-y-3 text-sm">
            <li>
              <strong className="text-ink">Nexus</strong> — dashboard, autonomy loop,
              run planner.
            </li>
            <li>
              <strong className="text-ink">Fleet</strong> — all agents, test chat,
              publish.
            </li>
            <li>
              <strong className="text-ink">Forge</strong> — create agents + factory
              pipeline.
            </li>
            <li>
              <strong className="text-ink">Marketplace</strong> — customer storefront
              (subscribe).
            </li>
            <li>
              <strong className="text-ink">Ledger</strong> — revenue, costs, margin.
            </li>
            <li>
              <strong className="text-ink">Vault</strong> — test policy before building.
            </li>
            <li>
              <strong className="text-ink">/use/slug</strong> — customer agent chat
              (no sidebar).
            </li>
          </ul>
        </Section>

        <Section id="stripe-local" title="Stripe setup on your machine">
          <p>
            With <code className="rounded bg-canvas-subtle px-1 text-[11px]">STRIPE_SECRET_KEY</code> in{" "}
            <code className="rounded bg-canvas-subtle px-1 text-[11px]">.env.local</code>,
            checkout redirects to Stripe. After payment, Trinity confirms the session
            on the success page (webhooks are optional for local dev).
          </p>
          <p className="mt-4 font-medium text-ink">Test card</p>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            4242 4242 4242 4242 · any future date · any CVC
          </p>
          <p className="mt-4 font-medium text-ink">Optional: webhooks</p>
          <pre className="mt-2 overflow-x-auto rounded-xl border border-border bg-ink px-4 py-3 text-xs text-surface">
            {`stripe listen --forward-to localhost:3000/api/webhooks/stripe`}
          </pre>
          <p className="mt-2 text-xs text-ink-muted">
            Copy the signing secret into STRIPE_WEBHOOK_SECRET. Not required if you
            use the success-page confirmation (enabled by default).
          </p>
        </Section>

        <Section id="faq" title="Common questions">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="font-semibold text-ink">
                I clicked Subscribe but stayed on Marketplace
              </dt>
              <dd className="mt-1 text-ink-muted">
                You should see a dialog first, then redirect. Check pop-up blockers.
                Open Help while testing — demo mode skips Stripe entirely.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">
                Chat says &quot;subscription required&quot;
              </dt>
              <dd className="mt-1 text-ink-muted">
                Use the exact email from checkout at /use/slug. Complete payment
                (or demo success) first.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Agent not found in Fleet chat</dt>
              <dd className="mt-1 text-ink-muted">
                Open the agent from Fleet list — don&apos;t use old URLs after
                restart (memory mode loses data).
              </dd>
            </div>
          </dl>
        </Section>
      </div>
    </div>
  );
}
