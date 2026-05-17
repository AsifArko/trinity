import type { Metadata } from "next";
import { AppShell } from "@/components/shell/app-shell";
import { getStorageMode } from "@/lib/store";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trinity — Command Center",
  description:
    "Autonomous AI agent factory and marketplace. Observe, build, sell, operate.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const storageMode = getStorageMode();

  return (
    <html lang="en">
      <body>
        <AppShell storageMode={storageMode}>{children}</AppShell>
      </body>
    </html>
  );
}
