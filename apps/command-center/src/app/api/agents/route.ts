import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function GET() {
  const { agents } = await getTrinityState();
  return NextResponse.json({ agents });
}
