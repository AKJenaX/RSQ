import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl leading-tight">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-border bg-card shadow-sm", className)}>
      {title ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/75 px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className="p-4">{children}</div>
    </section>
  );
}

const toneMap: Record<string, string> = {
  critical: "bg-destructive/15 text-destructive border-destructive/40",
  high: "bg-warning/15 text-warning border-warning/40",
  moderate: "bg-info/15 text-info border-info/40",
  low: "bg-muted text-muted-foreground border-border",
  success: "bg-success/15 text-success border-success/40",
  neutral: "bg-secondary text-secondary-foreground border-border",
  primary: "bg-primary/15 text-primary border-primary/40",
};

export function toneFor(value: string): keyof typeof toneMap {
  const v = value.toLowerCase();
  if (["critical", "active", "rejected", "low stock", "escalated"].includes(v)) return "critical";
  if (["high", "dispatched", "pending", "maintenance", "standby"].includes(v)) return "high";
  if (["moderate", "processing", "contained", "on duty", "assigned", "in_progress", "allocated"].includes(v)) return "moderate";
  if (["resolved", "received", "approved", "operational", "deployed", "available", "verified", "completed", "paid"].includes(v)) return "success";
  return "neutral";
}

export function StatusBadge({ label, tone }: { label: string; tone?: keyof typeof toneMap }) {
  const t = tone ?? toneFor(label);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneMap[t],
      )}
    >
      <span className="relative inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function StatCard({
  label,
  value,
  delta,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: string;
  delta?: string;
  hint?: string;
  icon?: ReactNode;
  accent?: "primary" | "success" | "warning" | "destructive" | "chart-5";
}) {
  return (
    <div
      className="metric-card min-w-0 rounded-lg border border-border bg-card shadow-sm h-full p-4 transition-colors group-hover:border-primary/60"
      style={accent ? { "--metric": `var(--${accent})` } as React.CSSProperties : undefined}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-sm font-medium text-sidebar-foreground max-sm:min-h-8 max-sm:text-xs">
          {label}
        </p>
        {icon ? <span className="hidden shrink-0 rounded-lg sm:inline-flex bg-current/10 p-2 text-[var(--metric,var(--primary))]">{icon}</span> : null}
      </div>
      <p className={cn("mt-2 text-[var(--metric,var(--primary))] font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]", value.length > 10 ? "text-base leading-9 sm:text-2xl" : "text-2xl leading-9 sm:text-3xl")}>{value}</p>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
        {delta ? (
          <span
            className={cn(
              "font-medium",
              delta.startsWith("-") ? "text-destructive" : "text-success",
            )}
          >
            {delta}
          </span>
        ) : null}
        {hint ? <span className="text-muted-foreground">{hint}</span> : null}
      </div>
    </div>
  );
}

export function Bar({ value, max, tone = "primary" }: { value: number; max: number; tone?: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
      <div
        className={cn("h-full rounded-full", tone === "success" ? "bg-success" : tone === "high" ? "bg-warning" : "bg-primary")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
