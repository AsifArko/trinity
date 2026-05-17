import { NextResponse } from "next/server";
import { getTrinityState, patchTrinityState } from "@/lib/store";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const decision = body.decision === "approve" ? "approve" : "deny";

  const current = await getTrinityState();
  const target = current.exceptions.find((e) => e.id === id);
  if (!target) {
    return NextResponse.json({ error: "Exception not found" }, { status: 404 });
  }

  const exceptions = current.exceptions.filter((e) => e.id !== id);
  await patchTrinityState({ exceptions });

  return NextResponse.json({
    resolved: true,
    id,
    decision,
  });
}
