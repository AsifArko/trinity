import { Header } from "@/components/shell/header";
import { ListingCard } from "@/components/marketplace/listing-card";
import { MarketplaceEmpty } from "@/components/marketplace/marketplace-empty";
import { PaymentModeBanner } from "@/components/marketplace/payment-mode-banner";
import { SellPathGuide } from "@/components/marketplace/sell-path-guide";
import { getTrinityState } from "@/lib/store";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default async function MarketplacePage() {
  const state = await getTrinityState();
  const published = state.listings.filter((l) => l.published);
  const draftListings = state.listings.filter((l) => !l.published);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Marketplace"
        subtitle="Your customer storefront — subscriptions via Stripe"
      />
      <div className="flex-1 space-y-8 p-8">
        <PaymentModeBanner />
        <SellPathGuide />

        {published.length > 0 ? (
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  Live listings
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {published.length} agent{published.length === 1 ? "" : "s"}{" "}
                  accepting subscriptions
                </p>
              </div>
              <p className="hidden text-xs text-ink-faint sm:block">
                Share: {process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}
                /marketplace
              </p>
            </div>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {published.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </section>
        ) : (
          <MarketplaceEmpty agents={state.agents} listings={state.listings} />
        )}

        {draftListings.length > 0 ? (
          <section className="rounded-2xl border border-border bg-canvas-subtle/40 p-6">
            <h2 className="text-sm font-semibold text-ink">
              Unpublished drafts
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              These exist but are not visible to customers until you publish
              from Fleet.
            </p>
            <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
              {draftListings.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between gap-4 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-ink">{l.name}</p>
                    <p className="text-xs text-ink-muted">/{l.slug}</p>
                  </div>
                  <Link
                    href={`/fleet/${l.agentId}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-dark"
                  >
                    Publish in Fleet
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
