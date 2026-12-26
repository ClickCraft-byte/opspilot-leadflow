"use client";

import React, { useMemo } from "react";
import { Download, Printer } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { PIPELINE_STAGES } from "@/types";
import { exportLeadsToCSV } from "@/lib/csv";
import { formatCurrency } from "@/lib/format";

export function AnalyticsView() {
  const { leads, team, tasks, automationRuns, currency, showToast } = useLeadFlow();

  const funnelData = useMemo(
    () =>
      PIPELINE_STAGES.map((stage) => {
        const items = leads.filter((l) => l.stage === stage);
        return {
          stage,
          count: items.length,
          value: items.reduce((s, l) => s + l.budget, 0),
        };
      }),
    [leads]
  );

  const teamPerf = useMemo(
    () =>
      team.map((m) => {
        const owned = leads.filter((l) => l.assignedTo === m.id);
        const won = owned.filter((l) => l.stage === "Won");
        return {
          name: m.name.split(" ")[0],
          leads: owned.length,
          won: won.length,
          revenue: won.reduce((s, l) => s + l.budget, 0),
        };
      }),
    [team, leads]
  );

  const sourceData = useMemo(() => {
    const map: Record<string, number> = {};
    leads.forEach((l) => {
      map[l.source] = (map[l.source] || 0) + 1;
    });
    const colors = ["#8B5CF6", "#3B82F6", "#10B981", "#F59E0B", "#EC4899", "#06B6D4", "#6366F1"];
    return Object.entries(map).map(([name, value], idx) => ({
      name,
      value,
      color: colors[idx % colors.length],
    }));
  }, [leads]);

  const avgScore = leads.length
    ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length)
    : 0;
  const wonRevenue = leads
    .filter((l) => l.stage === "Won")
    .reduce((s, l) => s + l.budget, 0);
  const taskCompletion = tasks.length
    ? Math.round((tasks.filter((t) => t.status === "Completed").length / tasks.length) * 100)
    : 0;
  const autoSuccess = automationRuns.length
    ? Math.round(
        (automationRuns.filter((r) => r.status === "completed").length / automationRuns.length) *
          100
      )
    : 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Analytics & Reports</h1>
          <p className="text-sm text-slate-400">
            Real-time aggregations computed directly from CRM, Pipeline, Follow-ups & Automation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              exportLeadsToCSV(leads, "opspilot-analytics-export.csv");
              showToast("Exported analytics CSV", "info");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 text-xs text-slate-200"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Top KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4">
          <div className="text-xs text-slate-400">Closed-Won Revenue</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {formatCurrency(wonRevenue, currency)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4">
          <div className="text-xs text-slate-400">Average Lead Score</div>
          <div className="text-2xl font-bold text-violet-300 mt-1">{avgScore} / 100</div>
        </div>
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4">
          <div className="text-xs text-slate-400">Follow-up Completion</div>
          <div className="text-2xl font-bold text-blue-300 mt-1">{taskCompletion}%</div>
        </div>
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4">
          <div className="text-xs text-slate-400">Automation Success Rate</div>
          <div className="text-2xl font-bold text-white mt-1">{autoSuccess}%</div>
        </div>
      </div>

      {/* Funnel & Team Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <h2 className="text-base font-semibold text-white mb-1">Sales Pipeline Funnel</h2>
          <p className="text-xs text-slate-400 mb-4">Lead count per stage</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData}>
                <XAxis dataKey="stage" stroke="#64748B" fontSize={10} interval={0} angle={-18} textAnchor="end" height={50} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B0F1F",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="Leads" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <h2 className="text-base font-semibold text-white mb-1">Team Performance</h2>
          <p className="text-xs text-slate-400 mb-4">Assigned leads vs. closed-won deals</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamPerf}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B0F1F",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="leads" name="Assigned Leads" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="won" name="Won Deals" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Source Breakdown */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
        <h2 className="text-base font-semibold text-white mb-1">Source Distribution</h2>
        <p className="text-xs text-slate-400 mb-4">Where your leads originate</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={sourceData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3}>
                  {sourceData.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B0F1F",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {sourceData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/[0.02]">
                <span className="flex items-center gap-2 text-slate-200">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-bold text-white">{s.value} leads</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
