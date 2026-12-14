import { useLocalDay } from "../hooks/useLocalDay";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader, Panel, StatCard } from "../components/ui-kit";
import { useReports } from "../hooks/useReports";
import { isResolvedIncident } from "../utils/statusUtils";

const tooltipStyle = {
  backgroundColor: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "8px",
  fontSize: "12px",
};

export function AnalyticsPage() {
  const today = useLocalDay();
  const { reports } = useReports();
  
  const incidentTrend = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today);
    day.setDate(day.getDate() - (6 - i));
    const start = day.getTime();
    const label = day.toLocaleDateString("en-US", { weekday: "short" });
    const end = day.setDate(day.getDate() + 1);
    const reported = reports.filter(r => r.timestamp != null && r.timestamp >= start && r.timestamp < end);
    const resolved = reports.filter(r => isResolvedIncident(r.status) && r.resolvedAt != null && r.resolvedAt >= start && r.resolvedAt < end);
    const times = reported.flatMap(r => r.assignedAt && r.timestamp && r.assignedAt >= r.timestamp
      ? [(r.assignedAt - r.timestamp) / 60000] : []);
    const total = times.reduce((sum, minutes) => sum + minutes, 0);
    return {
      day: label, incidents: reported.length, resolved: resolved.length,
      total, count: times.length, minutes: times.length ? Number((total / times.length).toFixed(1)) : null,
    };
  });
  const count = incidentTrend.reduce((sum, day) => sum + day.count, 0);
  const total = incidentTrend.reduce((sum, day) => sum + day.total, 0);

  return (
    <>
      <PageHeader title="Operational Analytics" subtitle="Assignment times and incident trends" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="primary" label="Avg. assignment time" value={count ? `${(total / count).toFixed(1)} min` : "N/A"} hint="Last 7 days" />
        <StatCard accent="success" label="Resolution Rate" value={`${Math.round((reports.filter(r => isResolvedIncident(r.status)).length / Math.max(reports.length, 1)) * 100)}%`} hint="All time" />
        <StatCard accent="chart-5" label="Incidents / Week" value={incidentTrend.reduce((sum, day) => sum + day.incidents, 0).toString()} hint="Last 7 days" />
        <StatCard accent="warning" label="Readiness Index" value="N/A" hint="Not configured" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Assignment Time Trend" description="Average minutes from report to assignment over 7 days">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={incidentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={32} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="minutes" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Zone Readiness" description="Composite score by response zone">
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border rounded-md border-border">
            Zone readiness tracking not configured.
          </div>
        </Panel>
      </div>

      <Panel title="Reported vs Resolved" description="Weekly throughput">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={incidentTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={30} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-accent)" }} />
              <Legend iconType="circle" />
              <Bar name="Reported" dataKey="incidents" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
              <Bar name="Resolved" dataKey="resolved" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </>
  );
}
