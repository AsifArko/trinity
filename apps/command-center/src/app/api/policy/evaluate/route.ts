import { evaluatePolicy } from "@trinity/policy-engine";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, description, category, capabilities } = body;

  if (!name || !description) {
    return NextResponse.json(
      { error: "name and description are required" },
      { status: 400 },
    );
  }

  const result = evaluatePolicy({
    name: String(name),
    description: String(description),
    category: category ? String(category) : undefined,
    capabilities: Array.isArray(capabilities)
      ? capabilities.map(String)
      : undefined,
  });

  return NextResponse.json(result);
}
