import { NextResponse } from "next/server";
import { getTrinityState } from "@/lib/store";

export async function GET() {
  const { exceptions } = await getTrinityState();
  return NextResponse.json({ exceptions });
}
