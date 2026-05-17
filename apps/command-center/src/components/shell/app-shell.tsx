"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";

export function AppShell({
  children,
  storageMode,
}: {
  children: React.ReactNode;
  storageMode: "mongodb" | "memory";
}) {
  const pathname = usePathname();
  const isCustomerRoute =
    pathname.startsWith("/use") || pathname === "/marketplace/success";

  if (isCustomerRoute) {
    return <div className="min-h-screen bg-canvas">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar storageMode={storageMode} />
      <main className="min-h-screen pl-[17.5rem]">{children}</main>
    </div>
  );
}
