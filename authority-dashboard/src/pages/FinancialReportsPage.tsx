import { useLocalDay } from "../hooks/useLocalDay";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FileText } from "lucide-react";
import { PageHeader, Panel, StatCard, StatusBadge } from "../components/ui-kit";
import { useFinance } from "../hooks/useFinance";
import { useAuth } from '../hooks/useAuth';
import { generateFinancialReport } from '../services/financeService';
import { formatINR, formatTimestamp } from '../utils/formatters';
import { useState, useEffect } from 'react';
import { useSearchParams } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const tooltipStyle = {
  backgroundColor: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: "8px",
  fontSize: "12px",
};

export function FinancialReportsPage() {
  const today = useLocalDay();
  const { funds, donations, expenses, financialReports, error } = useFinance();
  const { user } = useAuth();
  const [generating, setGenerating] = useState(false);
  const [period, setPeriod] = useState('Current Month');
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId');

  useEffect(() => {
    if (!reportId) {
      window.scrollTo(0, 0);
      const timer = setTimeout(() => window.scrollTo(0, 0), 10);
      return () => clearTimeout(timer);
    }
  }, [reportId]);

  useEffect(() => {
    if (reportId && financialReports.length > 0) {
      const el = document.getElementById(`report-${reportId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [reportId, financialReports]);
  
  const isDaily = period === 'Current Month' || period === 'Previous Month';
  let chartLength = 6;
  let monthOffset = 0;
  if (period === 'Current Month') { chartLength = 1; monthOffset = 0; }
  else if (period === 'Previous Month') { chartLength = 1; monthOffset = 1; }
  else if (period === 'Last 3 Months') { chartLength = 3; monthOffset = 0; }
  else if (period === 'Last 6 Months') { chartLength = 6; monthOffset = 0; }

  let realFinanceTrend: any[] = [];

  if (isDaily) {
    const d = new Date(today.getFullYear(), today.getMonth() - monthOffset, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    
    const now = new Date();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
    const endDay = isCurrentMonth ? now.getDate() : new Date(year, month + 1, 0).getDate();
    
    for (let day = 1; day <= endDay; day++) {
      const dayStart = new Date(year, month, day).getTime();
      let dayEnd = new Date(year, month, day, 23, 59, 59, 999).getTime();
      
      if (isCurrentMonth && day === endDay) {
        dayEnd = now.getTime();
      }

      const dayDonations = donations
        .filter(d => ['VERIFIED', 'ALLOCATED', 'COMPLETED'].includes(d.status) && d.createdAt && d.createdAt >= dayStart && d.createdAt <= dayEnd)
        .reduce((acc, d) => acc + (d.amount || 0), 0);
        
      const dayExpenses = expenses
        .filter(e => e.status === 'PAID' && e.paidAt && e.paidAt >= dayStart && e.paidAt <= dayEnd)
        .reduce((acc, e) => acc + (e.amount || 0), 0);
      
      const monthStr = d.toLocaleDateString("en-US", { month: "short" });
      const label = `${monthStr} ${day}`;
      const fullDate = new Date(year, month, day).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

      realFinanceTrend.push({
        label,
        fullDate,
        donations: dayDonations,
        expenses: dayExpenses,
        monthStart: dayStart,
        monthEnd: dayEnd
      });
    }
  } else {
    realFinanceTrend = Array.from({ length: chartLength }).map((_, i) => {
      const monthsAgo = (chartLength - 1 - i) + monthOffset;
      const d = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1);
      
      const monthStr = d.toLocaleDateString("en-US", { month: "short" });
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      
      let monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999).getTime();
      const now = new Date();
      if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) {
        monthEnd = now.getTime();
      }

      const monthDonations = donations
        .filter(d => ['VERIFIED', 'ALLOCATED', 'COMPLETED'].includes(d.status) && d.createdAt && d.createdAt >= monthStart && d.createdAt <= monthEnd)
        .reduce((acc, d) => acc + (d.amount || 0), 0);
        
      const monthExpenses = expenses
        .filter(e => e.status === 'PAID' && e.paidAt && e.paidAt >= monthStart && e.paidAt <= monthEnd)
        .reduce((acc, e) => acc + (e.amount || 0), 0);
      
      const fullDate = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        
      return { 
        label: monthStr, 
        fullDate,
        donations: monthDonations, 
        expenses: monthExpenses, 
        monthStart, 
        monthEnd 
      };
    });
  }

  const income = realFinanceTrend.reduce((s, m) => s + m.donations, 0);
  const spend = realFinanceTrend.reduce((s, m) => s + m.expenses, 0);

  const globalStart = realFinanceTrend[0]?.monthStart || 0;
  const globalEnd = realFinanceTrend[realFinanceTrend.length - 1]?.monthEnd || new Date().getTime();

  const filteredFunds = funds.filter(f => f.createdAt && f.createdAt >= globalStart && f.createdAt <= globalEnd);
  const totalAllocated = filteredFunds.reduce((acc, f) => acc + (f.allocatedAmount || 0), 0);
  const totalUtilized = filteredFunds.reduce((acc, f) => acc + (f.utilizedAmount || 0), 0);


  return (
    <>
      <PageHeader
        title="Financial Reports"
        subtitle="Statements, acquittals and donor accountability"
        actions={
          <div className="flex items-center gap-2">
            <select className="rounded-md border border-input bg-background px-3 py-2 text-sm outline-none" value={period} onChange={(e) => setPeriod(e.target.value)} disabled={generating}>
              <option>Current Month</option>
              <option>Previous Month</option>
              <option>Last 3 Months</option>
              <option>Last 6 Months</option>
            </select>
            <button onClick={async () => {
              if (!user) return;
              setGenerating(true);
              const snapshot = {
                income,
                allocated: totalAllocated,
                expenditure: spend,
                netPosition: income - spend,
                fundCount: filteredFunds.length,
                fundBalances: filteredFunds.map(f => ({
                  fundId: f.fundId || f.id || '',
                  purpose: f.purpose || '',
                  available: (f.allocatedAmount || 0) - (f.utilizedAmount || 0)
                }))
              };
              
              try {
                // 1. Generate PDF
                const doc = new jsPDF();
                
                // Header
                doc.setFontSize(20);
                doc.text("RSQ Authority", 14, 22);
                doc.setFontSize(14);
                doc.text("Financial Report", 14, 30);
                
                // Meta
                doc.setFontSize(10);
                doc.text(`Selected Period: ${period}`, 14, 40);
                doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 45);
                
                // KPIs
                const progRatio = Math.round((totalUtilized / Math.max(totalAllocated, 1)) * 100);
                doc.setFontSize(12);
                doc.text(`Total Income: ${formatINR(income)}`, 14, 55);
                doc.text(`Total Expenditure: ${formatINR(spend)}`, 14, 62);
                doc.text(`Net Position: ${formatINR(income - spend)}`, 14, 69);
                doc.text(`Programme Ratio: ${progRatio}%`, 14, 76);
                
                // Table Data
                const tableBody = realFinanceTrend.map(t => [
                  t.fullDate || t.label,
                  formatINR(t.donations),
                  formatINR(t.expenses)
                ]);
                
                autoTable(doc, {
                  startY: 85,
                  head: [['Date / Period', 'Income', 'Expenditure']],
                  body: tableBody,
                  theme: 'striped',
                  headStyles: { fillColor: [15, 23, 42] }
                });
                
                const filename = `RSQ-Financial-Report-${period.replace(/\s+/g, '-')}.pdf`;
                doc.save(filename);
                
                // 2. Create Firestore Record
                await generateFinancialReport(`RSQ Financial Report - ${period}`, period, user.uid, snapshot);
                
              } catch (e) {
                console.error("Report generation failed:", e);
                alert("Failed to generate report. Please try again.");
              } finally {
                setGenerating(false);
              }
            }} disabled={generating} className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
              <FileText className="h-4 w-4" /> {generating ? 'Generating...' : 'Generate report'}
            </button>
          </div>
        }
      />
      {error && <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">Financial records could not be loaded from Firestore.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard accent="success" label="Income" value={formatINR(income)} hint={period} />
        <StatCard accent="warning" label="Expenditure" value={formatINR(spend)} hint={period} />
        <StatCard accent="primary" label="Net Position" value={formatINR(income - spend)} hint={period} />
        <StatCard accent="chart-5" label="Programme Ratio" value={`${Math.round((totalUtilized / Math.max(totalAllocated, 1)) * 100)}%`} hint="Allocation used for funds created in this period" />
      </div>

      <Panel title="Income vs Expenditure" description={period}>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={realFinanceTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis 
                dataKey="label" 
                stroke="var(--color-muted-foreground)" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                minTickGap={20}
              />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} width={60} tickFormatter={(v) => formatINR(v as number, { maximumFractionDigits: 0 })} />
              <Tooltip 
                contentStyle={tooltipStyle} 
                formatter={(v: any) => formatINR(v as number)}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate || ''}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="donations" stroke="var(--color-chart-3)" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="expenses" stroke="var(--color-chart-4)" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="GENERATED FINANCIAL REPORTS" description="Audit records of generated financial summaries" className="lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 font-medium">Reference</th>
                  <th className="pb-2 font-medium">Report</th>
                  <th className="pb-2 font-medium">Period</th>
                  <th className="pb-2 font-medium">Generated</th>
                  <th className="pb-2 font-medium">Owner</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {financialReports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                      No financial reports generated yet.
                    </td>
                  </tr>
                ) : (
                  financialReports.map(report => (
                    <tr key={report.id} id={`report-${report.id}`} className={`hover:bg-accent/40 transition-colors ${reportId === report.id ? 'bg-primary/5 ring-1 ring-inset ring-primary' : ''}`}>
                      <td className="py-3 font-mono text-xs text-muted-foreground">{report.reportId}</td>
                      <td className="py-3 font-medium">{report.name}</td>
                      <td className="py-3 text-muted-foreground">{report.period}</td>
                      <td className="py-3 text-muted-foreground">{formatTimestamp(report.generatedAt)}</td>
                      <td className="py-3 font-mono text-xs text-muted-foreground">{report.generatedBy}</td>
                      <td className="py-3"><StatusBadge label={report.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Fund Balances" description="Closing position by programme">
          <ul className="space-y-4 text-sm">
            {funds.map((f) => (
              <li key={f.fundId} className="border-b border-border pb-4 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{f.purpose || f.fundId}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">Budget: {formatINR(f.totalAmount)}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-muted/30 p-2 rounded">
                    <p className="text-muted-foreground mb-1">Allocated</p>
                    <p className="font-medium">{formatINR(f.allocatedAmount || 0)}</p>
                  </div>
                  <div className="bg-muted/30 p-2 rounded">
                    <p className="text-muted-foreground mb-1">Utilized</p>
                    <p className="font-medium">{formatINR(f.utilizedAmount || 0)}</p>
                  </div>
                  <div className="bg-muted/30 p-2 rounded border border-primary/20 bg-primary/5">
                    <p className="text-primary/80 mb-1">Available</p>
                    <p className="font-medium text-primary">{formatINR((f.allocatedAmount || 0) - (f.utilizedAmount || 0))}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
