import { findListingBySlug, hasActiveEntitlement } from "@trinity/commerce";
import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const email = new URL(request.url).searchParams.get("email")?.trim() ?? "";

  if (!email) {
    return NextResponse.json({ active: false, reason: "missing_email" });
  }

  const state = await getTrinityState();
  const listing = findListingBySlug(state, slug);

  if (!listing) {
    return NextResponse.json(
      { active: false, reason: "not_found" },
      { status: 404 },
    );
  }

  const active = hasActiveEntitlement(state, email, listing.agentId);

  return NextResponse.json({
    active,
    reason: active ? "ok" : "no_subscription",
    listingId: listing.id,
  });
}
