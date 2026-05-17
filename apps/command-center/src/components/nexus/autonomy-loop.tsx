"use client";

import { motion } from "framer-motion";
import { AUTONOMY_PHASE_LABELS } from "@trinity/orchestrator";
import type { AutonomyPhase, OrchestratorStatus } from "@trinity/shared";
import { cn } from "@/lib/utils";

const PHASES = Object.keys(AUTONOMY_PHASE_LABELS) as AutonomyPhase[];

interface AutonomyLoopProps {
  status: OrchestratorStatus;
}

export function AutonomyLoop({ status }: AutonomyLoopProps) {
  const currentIndex = PHASES.indexOf(status.phase);

  return (
    <div className="surface-card p-6 lg:p-7">
      <div className="flex items-center justify-between">
        <h2 className="label-caps">Autonomy loop</h2>
        {status.isRunning ? (
          <span className="flex items-center gap-2 rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Running
          </span>
        ) : (
          <span className="rounded-full bg-canvas-subtle px-2.5 py-1 text-xs font-medium text-ink-muted">
            Idle
          </span>
        )}
      </div>

      <div className="mt-8 flex flex-wrap justify-between gap-3">
        {PHASES.map((phase, index) => {
          const isPast = index < currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <div
              key={phase}
              className="flex min-w-[4.5rem] flex-1 flex-col items-center gap-2"
            >
              <motion.div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border text-[10px] font-semibold transition-all",
                  isCurrent &&
                    "border-accent bg-accent-soft text-accent-dark shadow-md ring-2 ring-accent-muted/20",
                  isPast && "border-success/30 bg-success-soft text-success",
                  !isPast &&
                    !isCurrent &&
                    "border-border bg-canvas-subtle text-ink-faint",
                )}
                animate={isCurrent ? { scale: [1, 1.05, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
              >
                {index + 1}
              </motion.div>
              <span
                className={cn(
                  "text-center text-[10px] font-medium leading-tight",
                  isCurrent ? "text-accent-dark" : "text-ink-muted",
                )}
              >
                {AUTONOMY_PHASE_LABELS[phase]}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-7 text-center text-xs text-ink-muted">
        Next cycle at{" "}
        <span className="font-medium text-ink">
          {new Date(status.nextRunAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
        <span className="text-ink-faint"> · </span>
        {status.runsToday} runs today
      </p>
    </div>
  );
}
