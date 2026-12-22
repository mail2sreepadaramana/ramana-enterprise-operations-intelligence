import { useState, type ChangeEvent } from "react";
import { Badge } from "../../components/ui/Badge";
import { formatHours, formatPercent } from "../../lib/formatters";
import { analyzeEventLogs } from "../../../../../packages/process-intelligence/analyzer";
import { EUROSHADE_EVENTS } from "../../../../../packages/process-intelligence/euroshadeEvents";
import type { EventLogRecord } from "../../../../../packages/process-intelligence/types";
import { AiAdvisorPanel } from "./AiAdvisorPanel";

function parseCsv(text: string): EventLogRecord[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  return lines.slice(1).map((line) => {
    const c = line.split(",").map((v) => v.trim());
    return {
      caseId: c[0] || "CASE-1",
      activity: c[1] || "Activity",
      startTime: c[2] || new Date().toISOString(),
      endTime: c[3] || new Date().toISOString(),
      resourceId: c[4] || "u-ext",
      department: c[5] || "Ops",
      reworkFlag: (c[6] || "").toLowerCase() === "true",
      automationCandidate: (c[7] || "").toLowerCase() === "true"
    };
  });
}

export function ProcessMiningPage() {
  const [events, setEvents] = useState<EventLogRecord[]>(EUROSHADE_EVENTS);
  const [sourceLabel, setSourceLabel] = useState("EuroShade v0.1 (Default)");

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCsv(String(ev.target?.result || ""));
      if (parsed.length > 0) {
        setEvents(parsed);
        setSourceLabel(file.name);
      }
    };
    reader.readAsText(file);
  };

  const report = analyzeEventLogs(events);
  const topBottleneck = [...report.activities].sort((a, b) => b.totalWaitHours - a.totalWaitHours)[0];

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-border rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">Event Log Source: {sourceLabel}</h2>
          <p className="text-xs text-ink-muted">CSV Columns: caseId,activity,startTime,endTime,resourceId,department,reworkFlag,automationCandidate</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="px-3 py-1.5 text-xs font-medium rounded border border-border bg-surface-muted hover:bg-border/40 text-ink-primary cursor-pointer">
            Upload CSV
            <input type="file" accept=".csv" onChange={handleUpload} className="hidden" />
          </label>
          <button
            onClick={() => {
              setEvents(EUROSHADE_EVENTS);
              setSourceLabel("EuroShade v0.1 (Default)");
            }}
            className="px-3 py-1.5 text-xs font-medium rounded border border-border bg-surface text-ink-secondary hover:bg-surface-muted cursor-pointer"
          >
            Reset
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-border rounded-md p-4">
          <p className="text-xs font-medium text-ink-muted uppercase">Total Cases</p>
          <p className="mt-2 text-2xl font-semibold text-ink-primary numeric">{report.totalCases}</p>
          <p className="mt-1 text-xs text-ink-secondary">{events.length} total events</p>
        </div>
        <div className="bg-surface border border-border rounded-md p-4">
          <p className="text-xs font-medium text-ink-muted uppercase">Avg Lead Time</p>
          <p className="mt-2 text-2xl font-semibold text-ink-primary numeric">{formatHours(report.avgLeadTimeHours)}</p>
          <p className="mt-1 text-xs text-ink-secondary">End-to-end duration</p>
        </div>
        <div className="bg-surface border border-border rounded-md p-4">
          <p className="text-xs font-medium text-ink-muted uppercase">Avg Process Time</p>
          <p className="mt-2 text-2xl font-semibold text-ink-primary numeric">{formatHours(report.avgProcessTimeHours)}</p>
          <p className="mt-1 text-xs text-ink-secondary">Actual active work</p>
        </div>
        <div className="bg-surface border border-border rounded-md p-4">
          <p className="text-xs font-medium text-ink-muted uppercase">Flow Efficiency</p>
          <p className="mt-2 text-2xl font-semibold text-ink-primary numeric">{formatPercent(report.flowEfficiencyRatio)}</p>
          <p className="mt-1 text-xs text-ink-secondary">Process / Lead Time</p>
        </div>
      </section>

      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Activity Bottleneck Analysis</h2>
            <p className="text-xs text-ink-muted">Computed deterministically from loaded event logs.</p>
          </div>
          <Badge variant="neutral">Live TS Engine</Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-muted border-b border-border text-xs text-ink-muted uppercase">
              <tr>
                <th className="px-5 py-2.5">Activity</th>
                <th className="px-5 py-2.5 text-right">Cases</th>
                <th className="px-5 py-2.5 text-right">Avg Process</th>
                <th className="px-5 py-2.5 text-right">Total Wait</th>
                <th className="px-5 py-2.5 text-right">Rework</th>
                <th className="px-5 py-2.5">Automation Fit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {report.activities.map((a) => (
                <tr key={a.activity} className="hover:bg-surface-muted">
                  <td className="px-5 py-3 font-medium text-ink-primary">{a.activity}</td>
                  <td className="px-5 py-3 text-right numeric">{a.count}</td>
                  <td className="px-5 py-3 text-right numeric">{formatHours(a.avgProcessHours)}</td>
                  <td className="px-5 py-3 text-right numeric font-medium text-rose-700">{formatHours(a.totalWaitHours)}</td>
                  <td className="px-5 py-3 text-right numeric">{a.reworkCount}</td>
                  <td className="px-5 py-3">
                    <Badge variant={a.automationCandidate ? "success" : "neutral"}>
                      {a.automationCandidate ? "Candidate" : "Human Gate"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AiAdvisorPanel
        summary={{
          totalCases: report.totalCases,
          bottleneckActivity: topBottleneck ? `${topBottleneck.activity} (${formatHours(topBottleneck.totalWaitHours)} total wait, ${topBottleneck.reworkCount} rework)` : undefined,
          avgCycleTimeHours: Number(report.avgLeadTimeHours.toFixed(2)),
          extraNotes: `Avg Process Time: ${formatHours(report.avgProcessTimeHours)}, Flow Efficiency: ${formatPercent(report.flowEfficiencyRatio)}`
        }}
      />
    </div>
  );
}