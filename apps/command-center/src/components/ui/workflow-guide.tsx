import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WorkflowStep {
  title: string;
  description: string;
  href?: string;
  hrefLabel?: string;
}

interface WorkflowGuideProps {
  title: string;
  subtitle?: string;
  steps: WorkflowStep[];
  className?: string;
}

export function WorkflowGuide({
  title,
  subtitle,
  steps,
  className,
}: WorkflowGuideProps) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]",
        className,
      )}
    >
      <div className="mb-5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {subtitle ? (
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-muted">
            {subtitle}
          </p>
        ) : null}
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className="relative rounded-xl border border-border bg-canvas-subtle/40 p-4"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-xs font-semibold text-surface">
              {i + 1}
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">{step.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {step.description}
            </p>
            {step.href ? (
              <Link
                href={step.href}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-dark"
              >
                {step.hrefLabel ?? "Go"}
                <ArrowRight className="h-3 w-3" />
              </Link>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
