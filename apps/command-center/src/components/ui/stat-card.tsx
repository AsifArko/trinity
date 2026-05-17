"use client";

import { motion } from "framer-motion";
import {
  DollarSign,
  Layers,
  PiggyBank,
  Receipt,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  dollar: DollarSign,
  trending: TrendingUp,
  layers: Layers,
  zap: Zap,
  receipt: Receipt,
  piggy: PiggyBank,
} as const;

export type StatCardIcon = keyof typeof ICONS;

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon?: StatCardIcon;
  accent?: "accent" | "success" | "neutral";
  delay?: number;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "neutral",
  delay = 0,
}: StatCardProps) {
  const Icon: LucideIcon | undefined = icon ? ICONS[icon] : undefined;
  const styles = {
    accent: {
      value: "text-accent-dark",
      icon: "text-accent bg-accent-soft",
    },
    success: {
      value: "text-success",
      icon: "text-success bg-success-soft",
    },
    neutral: {
      value: "text-ink",
      icon: "text-ink-muted bg-canvas-subtle",
    },
  }[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card group relative overflow-hidden p-6 transition-shadow hover:shadow-[var(--shadow-elevated)]"
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-accent-soft/80 blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="relative flex items-start justify-between">
        <p className="label-caps">{label}</p>
        {Icon ? (
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              styles.icon,
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.5} />
          </span>
        ) : null}
      </div>
      <p
        className={cn(
          "mt-4 tabular-nums text-[2rem] font-medium leading-none tracking-tight",
          styles.value,
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{hint}</p>
      ) : null}
    </motion.div>
  );
}
