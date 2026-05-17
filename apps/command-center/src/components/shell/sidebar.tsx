"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  CircleHelp,
  Factory,
  LayoutDashboard,
  Layers,
  Shield,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Nexus", icon: LayoutDashboard },
  { href: "/fleet", label: "Fleet", icon: Layers },
  { href: "/forge", label: "Forge", icon: Factory },
  { href: "/marketplace", label: "Marketplace", icon: Store },
  { href: "/ledger", label: "Ledger", icon: Wallet },
  { href: "/vault", label: "Vault", icon: Shield },
  { href: "/help", label: "Help", icon: CircleHelp },
  { href: "/exceptions", label: "Exceptions", icon: AlertCircle, badge: 1 },
];

export function Sidebar({
  storageMode = "memory",
}: {
  storageMode?: "mongodb" | "memory";
}) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-[17.5rem] flex-col border-r border-border bg-surface shadow-[4px_0_24px_rgba(26,26,31,0.04)]">
      <div className="flex h-[4.5rem] items-center gap-3 border-b border-border px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft ring-1 ring-accent-muted/30">
          <Sparkles className="h-[1.125rem] w-[1.125rem] text-accent" strokeWidth={1.5} />
        </div>
        <div>
          <p className="text-[1.35rem] font-semibold leading-none tracking-tight text-ink">
            Trinity
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
            Command Center
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 p-4">
        {nav.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-all duration-200",
                active
                  ? "bg-accent-soft text-accent-dark shadow-sm ring-1 ring-accent-muted/25"
                  : "text-ink-secondary hover:bg-canvas-subtle hover:text-ink",
              )}
            >
              <Icon
                className={cn(
                  "h-[1.125rem] w-[1.125rem] shrink-0",
                  active ? "text-accent" : "text-ink-faint group-hover:text-ink-muted",
                )}
                strokeWidth={1.5}
              />
              <span className="flex-1">{item.label}</span>
              {item.badge ? (
                <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-surface">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="surface-inset rounded-xl p-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
            </span>
            <span className="text-xs font-medium text-ink-secondary">
              Autonomy loop active
            </span>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
            Phase: <span className="font-medium text-ink">Operate</span>
          </p>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            Storage:{" "}
            <span
              className={cn(
                "font-medium",
                storageMode === "mongodb" ? "text-success" : "text-warning",
              )}
            >
              {storageMode === "mongodb" ? "MongoDB" : "Memory"}
            </span>
          </p>
        </div>
      </div>
    </aside>
  );
}
