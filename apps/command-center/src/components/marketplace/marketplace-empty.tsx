import Link from "next/link";
import { ArrowRight, Rocket } from "lucide-react";
import type { Agent, MarketplaceListing } from "@trinity/shared";

interface MarketplaceEmptyProps {
  agents: Agent[];
  listings: MarketplaceListing[];
}

export function MarketplaceEmpty({ agents, listings }: MarketplaceEmptyProps) {
  const unpublished = listings.filter((l) => !l.published);
  const readyToPublish = agents.filter(
    (a) => a.status !== "listed" && !listings.some((l) => l.published && l.agentId === a.id),
  );

  return (
    <div className="rounded-2xl border border-dashed border-border-strong bg-canvas-subtle/40 p-8 text-center lg:p-12">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface shadow-sm">
        <Rocket className="h-6 w-6 text-accent" strokeWidth={1.5} />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-ink">
        No agents for sale yet
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
        The marketplace only shows agents you explicitly publish. Create one,
        test it, then publish from Fleet to start accepting subscriptions.
      </p>

      {(readyToPublish.length > 0 || unpublished.length > 0) && (
        <div className="mx-auto mt-6 max-w-sm rounded-xl border border-border bg-surface p-4 text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Waiting to go live
          </p>
          <ul className="mt-2 space-y-2">
            {readyToPublish.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/fleet/${a.id}`}
                  className="flex items-center justify-between text-sm font-medium text-ink hover:text-accent-dark"
                >
                  {a.name}
                  <ArrowRight className="h-4 w-4 text-ink-faint" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/forge" className="btn-primary">
          Create agent
        </Link>
        <Link href="/fleet" className="btn-ghost">
          Open Fleet
        </Link>
      </div>
    </div>
  );
}
