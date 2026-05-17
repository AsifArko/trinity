import { CustomerAgentChat } from "@/components/public/customer-agent-chat";
import { findListingBySlug } from "@trinity/commerce";
import { getTrinityState } from "@/lib/store";
import { formatUsd } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sparkles } from "lucide-react";

export default async function UseAgentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const state = await getTrinityState();
  const listing = findListingBySlug(state, slug);

  if (!listing) notFound();

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-border bg-surface/90 px-8 py-8 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft ring-1 ring-accent-muted/30">
            <Sparkles className="h-5 w-5 text-accent" strokeWidth={1.5} />
          </span>
          <div>
            <h1 className="text-3xl font-medium text-ink">
              {listing.name}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">Trinity agent runtime</p>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl space-y-6 p-8">
        <p className="text-sm leading-relaxed text-ink-secondary">
          {listing.description}
        </p>
        <p className="tabular-nums text-lg font-medium text-accent-dark">
          {formatUsd(listing.priceUsd)}{" "}
          <span className="text-sm font-normal text-ink-muted">
            / {listing.billing}
          </span>
        </p>
        <CustomerAgentChat slug={listing.slug} agentName={listing.name} />
        <p className="text-center text-xs text-ink-muted">
          Need access?{" "}
          <Link
            href="/marketplace"
            className="font-semibold text-accent hover:text-accent-dark"
          >
            Subscribe on the marketplace
          </Link>
        </p>
      </div>
    </div>
  );
}
