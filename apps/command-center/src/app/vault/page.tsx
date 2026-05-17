import { Header } from "@/components/shell/header";
import { violations } from "@/lib/mock-data";
import { formatRelativeTime } from "@/lib/utils";
import { PolicyChecker } from "@/components/vault/policy-checker";

const severityStyle = {
  low: "bg-canvas-subtle text-ink-muted",
  medium: "bg-warning-soft text-warning",
  high: "bg-danger-soft/70 text-danger",
  critical: "bg-danger-soft text-danger",
};

export default function VaultPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header
        title="Vault"
        subtitle="Policy engine, ethics gates, audit trail"
      />
      <div className="grid gap-8 p-8 xl:grid-cols-2">
        <PolicyChecker />
        <div className="surface-card p-6 lg:p-7">
          <h2 className="label-caps">Recent violations</h2>
          <ul className="mt-5 space-y-3">
            {violations.map((v) => (
              <li
                key={v.id}
                className="surface-inset rounded-xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${severityStyle[v.severity]}`}
                  >
                    {v.severity}
                  </span>
                  <span className="text-xs text-ink-faint">
                    {formatRelativeTime(v.createdAt)}
                  </span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {v.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
