import { useLocalDay } from "../hooks/useLocalDay";
import { Link, useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, Banknote, Map as MapIcon, Package, Users } from "lucide-react";
import { PageHeader, Panel, StatCard, StatusBadge } from "../components/ui-kit";
import { currency } from "../lib/mock-data";
import { useReports } from "../hooks/useReports";
import { useVolunteers } from "../hooks/useVolunteers";
import { useResources } from "../hooks/useResources";
import { useFinance } from "../hooks/useFinance";
import { useActivities } from "../hooks/useActivities";
import { useOperationalIntelligence } from "../hooks/useOperationalIntelligence";
import { isActiveIncident, isResolvedIncident } from "../utils/statusUtils";

const PIE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

const tooltipStyle = {
  backgroundColor: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "var(--color-foreground)",
};

function unavailable(state: string) {
  return ["error", "permission-denied", "not-configured"].includes(state);
}

function PanelMessage({ state, empty }: { state: string; empty: string }) {
  return (
    <p role="status" className="py-12 text-center text-sm text-muted-foreground">
      {state === "loading" ? "Loading..." : unavailable(state) ? "Data unavailable" : empty}
    </p>
  );
}

export function DashboardPage() {
  const today = useLocalDay();
  const navigate = useNavigate();
  const { reports, loadState: reportsLoadState } = useReports();
  const { volunteers, loadState: volunteersLoadState } = useVolunteers();
  const { resources, loadState: resourcesLoadState } = useResources();
  const { funds, loadState: financeLoadState } = useFinance();
  const { activities, loadState: activitiesLoadState } = useActivities();
  const intel = useOperationalIntelligence(reports, volunteers, resources);

  // Financial Stats
  const fundsAvailable = funds.reduce((acc, f) => acc + ((f.allocatedAmount || 0) - (f.utilizedAmount || 0)), 0);

  const counts = new Map<string, number>();
  for (const report of reports) {
    const type = report.incidentType || report.title || "Unknown";
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  const categories = Array.from(counts, ([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const incidentTypes = categories.length <= 5 ? categories : [
    ...categories.slice(0, 4),
    { name: "Remaining categories", value: categories.slice(4).reduce((sum, item) => sum + item.value, 0) },
  ];
  const priority = intel.incidentQueue.filter(r => isActiveIncident(r.status)).slice(0, 5);

  const incidentTrend = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (6 - i));
    const dayStr = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayStart = new Date(d.setHours(0, 0, 0, 0)).getTime();
    const dayEnd = new Date(d.setHours(23, 59, 59, 999)).getTime();
    const dayIncidents = reports.filter(r => {
      return typeof r.timestamp === 'number' && r.timestamp >= dayStart && r.timestamp <= dayEnd;
    }).length;
    const dayResolved = reports.filter(r => {
      const ts = r.resolvedAt;
      if (!ts) return false;
      return isResolvedIncident(r.status) && ts >= dayStart && ts <= dayEnd;
    }).length;
    return { day: dayStr, incidents: dayIncidents, resolved: dayResolved };
  });

  const available = resources.filter(r => r.status === "AVAILABLE").length;
  const metrics = [
    {
      to: "/incidents", label: "Active incidents", icon: AlertTriangle, color: "[--metric:var(--destructive)]",
      state: reportsLoadState, value: reports.filter(r => isActiveIncident(r.status)).length,
      hint: `of ${reports.length} reports`,
    },
    {
      to: "/volunteers", label: "Volunteers deployed", icon: Users, color: "[--metric:var(--primary)]",
      state: volunteersLoadState, value: volunteers.filter(v => v.status === "ASSIGNED").length,
      hint: `of ${volunteers.length} registered`,
    },
    {
      to: "/resources", label: "Resource readiness", icon: Package, color: "[--metric:var(--success)]",
      state: resourcesLoadState, value: resources.length ? `${Math.round(available / resources.length * 100)}%` : "-",
      hint: `${available} of ${resources.length} available`,
    },
    {
      to: "/funds", label: "Funds available", icon: Banknote, color: "[--metric:var(--warning)]",
      state: financeLoadState, value: currency(fundsAvailable),
      hint: `across ${funds.length} ${funds.length === 1 ? "fund" : "funds"}`,
    },
  ];
  const primaryDataError = metrics.some(metric => unavailable(metric.state));

  return (
    <>
      <PageHeader
        title="Command Dashboard"
        subtitle="Incident response and capacity across all zones"
        actions={
          <Link to="/live-map" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            <MapIcon className="size-4" /> Open live map
          </Link>
        }
      />

      {primaryDataError && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          Unable to load primary dashboard data. Please check your network and access permissions.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
        {metrics.map(({ to, label, icon: Icon, color, state, value, hint }) => (
          <Link key={to} to={to} className={`group min-w-0 rounded-lg max-sm:[&>div]:p-3 ${color}`}>
            <StatCard
              label={label}
              value={state === "loading" || unavailable(state) ? "-" : String(value)}
              hint={state === "loading" ? "Loading..." : unavailable(state) ? "Data unavailable" : hint}
              icon={<Icon className="size-4" />}
            />
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Incident Volume"
          description="Last 7 days"
          className="xl:col-span-2"
        >
          {reportsLoadState === "loading" || unavailable(reportsLoadState) || !reports.length ? (
            <PanelMessage state={reportsLoadState} empty="No reports recorded" />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={incidentTrend}>
                  <defs>
                    <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gRes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={28} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                  <Area name="Reported" type="monotone" dataKey="incidents" stroke="var(--color-chart-1)" fill="url(#gInc)" strokeWidth={2} />
                  <Area name="Resolved" type="monotone" dataKey="resolved" stroke="var(--color-chart-3)" fill="url(#gRes)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Incident Mix" description="All reports by category">
          {reportsLoadState === "loading" || unavailable(reportsLoadState) || !reports.length ? (
            <PanelMessage state={reportsLoadState} empty="No reports recorded" />
          ) : (
            <>
              <div className="relative h-40">
                <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                  <strong className="text-2xl tabular-nums">{reports.length}</strong>
                  <span className="text-xs text-muted-foreground">Reports</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incidentTypes}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={73}
                      paddingAngle={2}
                      stroke="var(--color-card)"
                    >
                      {incidentTypes.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 grid gap-1.5 text-xs">
                {incidentTypes.map((t, i) => (
                  <li key={i} className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                    />
                    <span className="truncate" title={t.name}>{t.name}</span>
                    <span className="ml-auto tabular-nums text-foreground">{Math.round(t.value / reports.length * 100)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          title="Priority Incidents"
          description="Highest severity open calls"
          className="xl:col-span-2"
          actions={
            <Link to="/incidents" className="text-xs font-medium text-primary hover:underline">
              View all
            </Link>
          }
        >
          {reportsLoadState === "loading" || unavailable(reportsLoadState) || !priority.length ? (
            <PanelMessage state={reportsLoadState} empty="No active incidents" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="pb-2 font-medium">ID</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Location</th>
                    <th className="pb-2 font-medium">Severity</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {priority.map((i) => (
                    <tr key={i.reportId} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/incidents/${i.reportId}`)}>
                      <td className="py-2.5 font-mono text-xs text-muted-foreground"><Link to={`/incidents/${i.reportId}`} onClick={event => event.stopPropagation()} className="text-primary hover:underline">{i.reportId.slice(0, 8)}</Link></td>
                      <td className="py-2.5 font-medium">{i.title || i.incidentType || 'Unknown'}</td>
                      <td className="py-2.5 text-muted-foreground">{i.latitude != null && i.longitude != null ? `${i.latitude}, ${i.longitude}` : "Unknown"}</td>
                      <td className="py-2.5"><StatusBadge label={(i.severity as string) || "UNKNOWN"} /></td>
                      <td className="py-2.5"><StatusBadge label={(i.status as string) || "OPEN"} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel
          title="Live Activity"
          description="Latest coordination log"
          actions={
            <Link to="/activity" className="text-xs font-medium text-primary hover:underline">
              Open
            </Link>
          }
        >
          <div className="space-y-4">
            {activitiesLoadState === 'loading' ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading activity feed...</p>
            ) : activitiesLoadState === 'permission-denied' ? (
              <p className="py-8 text-center text-sm text-destructive">Unable to load activity feed (Permission Denied).</p>
            ) : activitiesLoadState === 'error' ? (
              <p className="py-8 text-center text-sm text-destructive">Unable to load activity feed.</p>
            ) : activitiesLoadState === 'empty' ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No activity recorded.</p>
            ) : (
              <ul className="space-y-3">
                {activities.slice(0, 5).map((activity) => (
                  <li 
                    key={activity.id} 
                    className={`flex gap-3 text-sm ${activity.metadata?.reportId || activity.metadata?.incidentId ? "cursor-pointer hover:bg-muted/50 p-1 -m-1 rounded-md" : ""}`}
                    onClick={() => {
                      const id = activity.metadata?.reportId || activity.metadata?.incidentId;
                      if (id) navigate(`/incidents/${id}`);
                    }}
                  >
                    <span className="mt-1 font-mono text-xs text-muted-foreground">{activity.timestamp ? new Date(activity.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : '—'}</span>
                    <div className="min-w-0">
                      <p className="leading-snug">{activity.metadata?.description || activity.type.replace(/_/g, " ")}</p>
                      <p className="truncate text-xs text-muted-foreground">{activity.performedBy}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Resource Availability" description="Current asset status" className="xl:col-span-1">
          {resourcesLoadState === "loading" || unavailable(resourcesLoadState) || !resources.length ? (
            <PanelMessage state={resourcesLoadState} empty="No resources recorded" />
          ) : (
            <ul className="space-y-3">
              {resources.slice(0, 5).map((r) => (
                <li key={r.id}>
                  <Link
                    className="-mx-2 flex items-center justify-between gap-2 rounded-md p-2 text-sm hover:bg-muted/50"
                    to={`/resources?resourceId=${r.id}`}
                  >
                    <span className="truncate">{r.name}</span>
                    <StatusBadge
                      label={(r.status || "Unknown").replace(/_/g, " ")}
                      tone={r.status === "AVAILABLE" ? "success" : undefined}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Fund Utilisation" description="Spent against allocation" className="xl:col-span-2">
          {financeLoadState === "loading" || unavailable(financeLoadState) || !funds.length ? (
            <PanelMessage state={financeLoadState} empty="No funds recorded" />
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funds.map((f) => ({ fundId: f.fundId, name: (f.purpose || f.fundId).split(" ")[0], allocated: f.allocatedAmount || 0, spent: f.utilizedAmount || 0 }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={50} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => currency(v as number)} cursor={{fill: 'var(--color-muted)', opacity: 0.2}} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Bar name="Allocated" dataKey="allocated" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} className="cursor-pointer hover:opacity-80" onClick={(data: any) => { if (data?.fundId) navigate(`/funds?fundId=${data.fundId}`); }} />
                  <Bar name="Spent" dataKey="spent" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} className="cursor-pointer hover:opacity-80" onClick={(data: any) => { if (data?.fundId) navigate(`/funds?fundId=${data.fundId}`); }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
