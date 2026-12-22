import { describe, it, expect } from "vitest";
import { analyzeEventLogs } from "./analyzer";
import type { EventLogRecord } from "./types";

describe("analyzeEventLogs", () => {
  it("calculates lead time, process time, and flow efficiency accurately", () => {
    const events: EventLogRecord[] = [
      {
        caseId: "C-101",
        activity: "Order Registration",
        startTime: "2026-12-01T08:00:00Z",
        endTime: "2026-12-01T09:00:00Z",
        resourceId: "u-1",
        department: "Sales",
        reworkFlag: false,
        automationCandidate: true,
      },
      {
        caseId: "C-101",
        activity: "Invoice Verification",
        startTime: "2026-12-01T12:00:00Z", // 3h wait time
        endTime: "2026-12-01T13:00:00Z",   // 1h process time
        resourceId: "u-2",
        department: "Finance",
        reworkFlag: true,
        automationCandidate: true,
      },
    ];

    const report = analyzeEventLogs(events);
    expect(report.totalCases).toBe(1);
    expect(report.avgLeadTimeHours).toBe(5);
    expect(report.avgProcessTimeHours).toBe(2);
    expect(report.flowEfficiencyRatio).toBe(0.4);
  });

  it("ranks topBottlenecks using totalWaitHours + reworkCount * 2", () => {
    const events: EventLogRecord[] = [
      {
        caseId: "C-201",
        activity: "Step A",
        startTime: "2026-12-01T08:00:00Z",
        endTime: "2026-12-01T09:00:00Z",
        resourceId: "u-1",
        department: "Ops",
        reworkFlag: false,
        automationCandidate: false,
      },
      {
        caseId: "C-201",
        activity: "Step B",
        startTime: "2026-12-01T10:00:00Z", // 1h wait + 2 rework weight = 3
        endTime: "2026-12-01T11:00:00Z",
        resourceId: "u-2",
        department: "Finance",
        reworkFlag: true,
        automationCandidate: true,
      },
      {
        caseId: "C-201",
        activity: "Step C",
        startTime: "2026-12-01T13:00:00Z", // 2h wait + 0 rework = 2
        endTime: "2026-12-01T14:00:00Z",
        resourceId: "u-3",
        department: "Audit",
        reworkFlag: false,
        automationCandidate: false,
      },
    ];

    const report = analyzeEventLogs(events);
    expect(report.topBottlenecks[0].activity).toBe("Step B");
    expect(report.topBottlenecks[1].activity).toBe("Step C");
  });

  it("sorts unsorted events chronologically within the same case", () => {
    const events: EventLogRecord[] = [
      {
        caseId: "C-301",
        activity: "Second",
        startTime: "2026-12-01T12:00:00Z",
        endTime: "2026-12-01T13:00:00Z",
        resourceId: "u-2",
        department: "Finance",
        reworkFlag: false,
        automationCandidate: false,
      },
      {
        caseId: "C-301",
        activity: "First",
        startTime: "2026-12-01T09:00:00Z",
        endTime: "2026-12-01T10:00:00Z",
        resourceId: "u-1",
        department: "Ops",
        reworkFlag: false,
        automationCandidate: true,
      },
    ];

    const report = analyzeEventLogs(events);
    expect(report.avgLeadTimeHours).toBe(4);
    expect(report.activities.find((a) => a.activity === "Second")?.totalWaitHours).toBe(2);
  });

  it("handles an empty event log gracefully without NaN or crashing", () => {
    const report = analyzeEventLogs([]);
    expect(report.totalCases).toBe(1); // fallback divisor in analyzer.ts
    expect(report.avgLeadTimeHours).toBe(0);
    expect(report.avgProcessTimeHours).toBe(0);
    expect(report.flowEfficiencyRatio).toBe(0);
    expect(report.activities).toEqual([]);
    expect(report.topBottlenecks).toEqual([]);
  });

  it("aggregates metrics across multiple distinct cases", () => {
    const events: EventLogRecord[] = [
      {
        caseId: "C-1",
        activity: "Approval",
        startTime: "2026-12-01T10:00:00Z",
        endTime: "2026-12-01T12:00:00Z",
        resourceId: "u-1",
        department: "Finance",
        reworkFlag: false,
        automationCandidate: false,
      },
      {
        caseId: "C-2",
        activity: "Approval",
        startTime: "2026-12-01T10:00:00Z",
        endTime: "2026-12-01T14:00:00Z",
        resourceId: "u-1",
        department: "Finance",
        reworkFlag: true,
        automationCandidate: false,
      },
    ];

    const report = analyzeEventLogs(events);
    expect(report.totalCases).toBe(2);
    expect(report.activities[0].count).toBe(2);
    expect(report.activities[0].avgProcessHours).toBe(3);
    expect(report.activities[0].reworkCount).toBe(1);
  });
});