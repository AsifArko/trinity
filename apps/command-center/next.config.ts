import path from "node:path";
import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";

/** Monorepo root — `.env.local` lives here, not under apps/command-center */
const monorepoRoot = path.resolve(__dirname, "../..");
loadEnvConfig(monorepoRoot);

const nextConfig: NextConfig = {
  transpilePackages: [
    "@trinity/db",
    "@trinity/shared",
    "@trinity/policy-engine",
    "@trinity/orchestrator",
    "@trinity/ai",
    "@trinity/factory",
    "@trinity/commerce",
    "@trinity/autonomy",
    "@trinity/guard",
  ],
};

export default nextConfig;
