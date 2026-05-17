"use client";

import { Bell } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { KillSwitchButton } from "./kill-switch-button";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      actions={
        <>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-ink-muted shadow-sm transition-all hover:border-border-strong hover:text-ink"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <KillSwitchButton />
        </>
      }
    />
  );
}
