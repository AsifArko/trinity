import Link from "next/link";
import {
  ArrowRight,
  Check,
  Circle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import type { FactoryPipelineItem } from "@trinity/shared";
import {
  PIPELINE_STAGES,
  STAGE_META,
  agentIdFromPipelineId,
  stageIndex,
} from "@/lib/pipeline-stages";
import { formatRelativeTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PipelinePanelProps {
  items: FactoryPipelineItem[];
}

export function PipelinePanel({ items }: PipelinePanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Factory pipeline</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Each agent moves through six automated stages. Trinity advances
            builds while Nexus is open or when the autonomy cron runs.
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-border bg-canvas-subtle px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-ink-muted">
          {items.length} active
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong/80 bg-canvas-subtle/30 px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface shadow-sm">
            <Loader2 className="h-5 w-5 text-ink-faint" />
          </div>
          <p className="mt-4 text-sm font-medium text-ink-secondary">
            No builds in progress
          </p>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-ink-muted">
            Create an agent on the left. It enters the pipeline immediately —
            spec → generate → test → red team → package → publish.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {items.map((item) => (
            <PipelineCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

function PipelineCard({ item }: { item: FactoryPipelineItem }) {
  const currentIdx = stageIndex(item.stage);
  const agentId = agentIdFromPipelineId(item.id);
  const meta = STAGE_META[item.stage];

  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]">
      <div className="border-b border-border bg-gradient-to-r from-canvas-subtle/60 to-surface px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-ink">
              {item.name}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 font-medium text-accent-dark">
                <Loader2 className="h-3 w-3 animate-spin" />
                {meta.label}
              </span>
              <span>·</span>
              <span>Started {formatRelativeTime(item.startedAt)}</span>
            </p>
          </div>
          <p className="tabular-nums text-2xl font-semibold text-ink">
            {item.progress}
            <span className="text-sm font-normal text-ink-muted">%</span>
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
          {meta.description}
        </p>
      </div>

      <div className="px-5 py-4">
        <div className="flex items-center justify-between gap-1">
          {PIPELINE_STAGES.map((stage, idx) => {
            const done = idx < currentIdx;
            const active = idx === currentIdx;
            const upcoming = idx > currentIdx;

            return (
              <div key={stage} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold transition-colors",
                    done &&
                      "border-success/30 bg-success-soft text-success",
                    active &&
                      "border-accent bg-accent text-surface shadow-sm",
                    upcoming &&
                      "border-border bg-canvas-subtle text-ink-faint",
                  )}
                  title={STAGE_META[stage].label}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : active ? (
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-surface" />
                  ) : (
                    <Circle className="h-2 w-2 fill-current opacity-40" />
                  )}
                </div>
                <span
                  className={cn(
                    "hidden text-center text-[9px] font-medium uppercase tracking-wide sm:block",
                    active ? "text-accent-dark" : "text-ink-faint",
                  )}
                >
                  {STAGE_META[stage].label.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-canvas-subtle">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-muted via-accent to-accent-dark transition-all duration-700"
            style={{ width: `${item.progress}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p className="flex items-center gap-1.5 text-xs text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-success" />
            Policy passed · autonomy will advance stages
          </p>
          {agentId ? (
            <Link
              href={`/fleet/${agentId}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-dark"
            >
              Open in Fleet
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}
