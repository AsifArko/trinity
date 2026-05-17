import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function GET() {
  const { listings } = await getTrinityState();
  return NextResponse.json({
    listings: listings.filter((l) => l.published),
  });
}
