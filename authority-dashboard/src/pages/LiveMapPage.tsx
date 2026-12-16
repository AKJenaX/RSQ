
import { Layers } from "lucide-react";
import { PageHeader, Panel, StatCard } from "../components/ui-kit";
import { useReports } from "../hooks/useReports";
import { LiveIncidentMap } from "../components/LiveIncidentMap";
import { isResolvedIncident } from "../utils/statusUtils";

export function LiveMapPage() {
  const { reports } = useReports();
  
  const active = reports.filter(r => !isResolvedIncident(r.status));
  const mappedReports = active.filter(r => r.latitude != null && r.longitude != null &&
    Math.abs(r.latitude) <= 90 && Math.abs(r.longitude) <= 180);
  const assigned = active.filter(r => r.assignedVolunteerId).length;

  return (
    <>
      <PageHeader title="Live Operations Map" subtitle="Open incidents and volunteer assignments" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="primary" label="Mapped incidents" value={String(mappedReports.length)} hint="With coordinates" />
        <StatCard accent="warning" label="Unmapped incidents" value={String(active.length - mappedReports.length)} hint="Missing or invalid coordinates" />
        <StatCard accent="success" label="With a volunteer" value={String(assigned)} hint="Open incidents" />
        <StatCard accent="chart-5" label="Without a volunteer" value={String(active.length - assigned)} hint="Open incidents" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel
          title="Sector Overview"
          description="Interactive geographic view"
          className="lg:col-span-2"
          actions={
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Layers className="h-3.5 w-3.5" /> Incident layer
            </span>
          }
        >
          <div className="h-[500px] w-full rounded-md overflow-hidden border border-border">
            <LiveIncidentMap incidents={mappedReports} />
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel title="Field Channels" description="Radio traffic status">
            <div className="py-4 text-center text-sm text-muted-foreground border rounded-md border-border">
              Not configured
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}