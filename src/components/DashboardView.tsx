"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  CheckCircle2,
  Flame,
  TrendingUp,
  IndianRupee,
  DollarSign,
  Clock,
  Zap,
  ArrowRight,
  Workflow,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { formatCurrency, formatRelativeTime, isOverdue } from "@/lib/format";
import { PIPELINE_STAGES } from "@/types";

export function DashboardView() {
  const {
    leads,
    tasks,
    activities,
    automationRuns,
    currency,
    setActiveSection,
    navigateWithLeadFilter,
    setSelectedLeadId,
  } = useLeadFlow();

  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d" | "all">("all");

  const filteredLeads = useMemo(() => {
    if (dateRange === "all") return leads;
    const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
    const cutoff = Date.now() - days * 86400000;
    return leads.filter((l) => new Date(l.createdAt).getTime() >= cutoff);
  }, [leads, dateRange]);

  const metrics = useMemo(() => {
    const total = filteredLeads.length;
    const newLeads = filteredLeads.filter((l) => l.stage === "New").length;
    const qualified = filteredLeads.filter((l) => l.stage !== "New" && l.stage !== "Lost").length;
    const hot = filteredLeads.filter((l) => l.temperature === "HOT").length;
    const won = filteredLeads.filter((l) => l.stage === "Won").length;
    const conversionRate = total > 0 ? (won / total) * 100 : 0;
    const revenuePipeline = filteredLeads
      .filter((l) => l.stage !== "Lost")
      .reduce((acc, l) => acc + l.budget, 0);
    const pendingFollowUps = tasks.filter((t) => t.status === "Pending").length;
    const completedRuns = automationRuns.filter((r) => r.status === "completed").length;
    const automationRate =
      automationRuns.length > 0 ? (completedRuns / automationRuns.length) * 100 : 100;

    return {
      total,
      newLeads,
      qualified,
      hot,
      conversionRate,
      revenuePipeline,
      pendingFollowUps,
      automationRate,
    };
  }, [filteredLeads, tasks, automationRuns]);

  const growthChartData = useMemo(() => {
    const buckets: Record<string, { label: string; leads: number; qualified: number }> = {};
    const sorted = [...filteredLeads].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    let runningTotal = 0;
    let runningQualified = 0;
    sorted.forEach((l) => {
      const label = new Date(l.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      runningTotal += 1;
      if (l.stage !== "New" && l.stage !== "Lost") runningQualified += 1;
      buckets[label] = { label, leads: runningTotal, qualified: runningQualified };
    });
    return Object.values(buckets);
  }, [filteredLeads]);

  const tempData = useMemo(() => {
    const hot = filteredLeads.filter((l) => l.temperature === "HOT").length;
    const warm = filteredLeads.filter((l) => l.temperature === "WARM").length;
    const cold = filteredLeads.filter((l) => l.temperature === "COLD").length;
    return [
      { name: "HOT (80–100)", value: hot, color: "#F43F5E" },
      { name: "WARM (50–79)", value: warm, color: "#F59E0B" },
      { name: "COLD (0–49)", value: cold, color: "#3B82F6" },
    ];
  }, [filteredLeads]);

  const sourceData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredLeads.forEach((l) => {
      map[l.source] = (map[l.source] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredLeads]);

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status === "Pending")
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 4),
    [tasks]
  );

  const kpiCards = [
    {
      label: "Total Leads",
      value: metrics.total.toString(),
      sub: "Click to view all CRM records",
      icon: Users,
      accent: "from-blue-500/20 to-indigo-500/5 border-blue-500/25 text-blue-400",
      onClick: () => navigateWithLeadFilter({ stage: "ALL", temperature: "ALL" }),
    },
    {
      label: "New Leads",
      value: metrics.newLeads.toString(),
      sub: "Awaiting first qualification",
      icon: UserPlus,
      accent: "from-cyan-500/20 to-blue-500/5 border-cyan-500/25 text-cyan-400",
      onClick: () => navigateWithLeadFilter({ stage: "New" }),
    },
    {
      label: "Qualified Leads",
      value: metrics.qualified.toString(),
      sub: "Active qualified & won deals",
      icon: CheckCircle2,
      accent: "from-emerald-500/20 to-teal-500/5 border-emerald-500/25 text-emerald-400",
      onClick: () => navigateWithLeadFilter({ stage: "Qualified" }),
    },
    {
      label: "Hot Leads",
      value: metrics.hot.toString(),
      sub: "Score 80–100 priority",
      icon: Flame,
      accent: "from-rose-500/20 to-orange-500/5 border-rose-500/25 text-rose-400",
      onClick: () => navigateWithLeadFilter({ temperature: "HOT" }),
    },
    {
      label: "Conversion Rate",
      value: `${metrics.conversionRate.toFixed(1)}%`,
      sub: "(Won / Total Leads) × 100",
      icon: TrendingUp,
      accent: "from-violet-500/20 to-purple-500/5 border-violet-500/25 text-violet-400",
      onClick: () => navigateWithLeadFilter({ stage: "Won" }),
    },
    {
      label: "Revenue Pipeline",
      value: formatCurrency(metrics.revenuePipeline, currency),
      sub: "Active non-lost deal value",
      icon: currency === "INR" ? IndianRupee : DollarSign,
      accent: "from-amber-500/20 to-yellow-500/5 border-amber-500/25 text-amber-400",
      onClick: () => setActiveSection("pipeline"),
    },
    {
      label: "Pending Follow-ups",
      value: metrics.pendingFollowUps.toString(),
      sub: `${tasks.filter((t) => isOverdue(t.dueDate, t.status)).length} overdue tasks`,
      icon: Clock,
      accent: "from-fuchsia-500/20 to-pink-500/5 border-fuchsia-500/25 text-fuchsia-400",
      onClick: () => setActiveSection("followups"),
    },
    {
      label: "Automation Success",
      value: `${metrics.automationRate.toFixed(0)}%`,
      sub: `${automationRuns.length} workflow executions`,
      icon: Zap,
      accent: "from-indigo-500/20 to-violet-500/5 border-indigo-500/25 text-indigo-400",
      onClick: () => setActiveSection("automation"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Overview Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Live metrics calculated dynamically from your active lead database ·{" "}
            <span className="text-violet-300">Illustrative Demo Data</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1">
            {(["7d", "30d", "90d", "all"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  dateRange === r
                    ? "bg-violet-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {r === "all" ? "All Time" : `Last ${r}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              onClick={card.onClick}
              className={`text-left rounded-2xl bg-gradient-to-br ${card.accent} border p-4 hover:scale-[1.01] transition-all group`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">{card.label}</span>
                <div className="p-2 rounded-xl bg-white/[0.06]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-white tracking-tight">{card.value}</div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                <span>{card.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Lead Growth */}
        <div className="xl:col-span-2 rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Lead Growth Overview</h2>
              <p className="text-xs text-slate-400">Cumulative leads vs. qualified pipeline</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/20">
              {filteredLeads.length} records
            </span>
          </div>
          {growthChartData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No leads in selected date range.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthChartData}>
                  <defs>
                    <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="qualGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="label" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B0F1F",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    name="Total Leads"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fill="url(#leadGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="qualified"
                    name="Qualified"
                    stroke="#8B5CF6"
                    strokeWidth={2.5}
                    fill="url(#qualGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Temperature Distribution */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 flex flex-col">
          <h2 className="text-base font-semibold text-white">Lead Temperature</h2>
          <p className="text-xs text-slate-400 mb-3">Automatic 5-factor score classification</p>
          {filteredLeads.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
              No lead data available.
            </div>
          ) : (
            <>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={tempData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={4}
                    >
                      {tempData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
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
              <div className="space-y-2 mt-2">
                {tempData.map((t) => {
                  const pct =
                    filteredLeads.length > 0
                      ? Math.round((t.value / filteredLeads.length) * 100)
                      : 0;
                  return (
                    <div key={t.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-slate-300">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: t.color }}
                        />
                        {t.name}
                      </span>
                      <span className="font-semibold text-white">
                        {t.value} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Pipeline Summary + Source Bar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Pipeline Stages Strip */}
        <div className="xl:col-span-2 rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Sales Pipeline Snapshot</h2>
              <p className="text-xs text-slate-400">Live lead counts across all 8 stages</p>
            </div>
            <button
              onClick={() => setActiveSection("pipeline")}
              className="text-xs text-violet-400 hover:text-violet-300 inline-flex items-center gap-1"
            >
              Open Kanban <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PIPELINE_STAGES.map((stage) => {
              const stageLeads = filteredLeads.filter((l) => l.stage === stage);
              const val = stageLeads.reduce((s, l) => s + l.budget, 0);
              return (
                <button
                  key={stage}
                  onClick={() => navigateWithLeadFilter({ stage })}
                  className="rounded-xl bg-white/[0.03] border border-white/10 hover:border-violet-500/40 p-3 text-left transition"
                >
                  <div className="text-[11px] text-slate-400 truncate">{stage}</div>
                  <div className="mt-1 text-lg font-bold text-white">{stageLeads.length}</div>
                  <div className="text-[11px] text-violet-300 mt-0.5">
                    {formatCurrency(val, currency)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Source Distribution */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <h2 className="text-base font-semibold text-white">Lead Sources</h2>
          <p className="text-xs text-slate-400 mb-3">Acquisition channel breakdown</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData} layout="vertical" margin={{ left: 8, right: 12 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={95}
                  stroke="#94A3B8"
                  fontSize={11}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B0F1F",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="Leads" fill="#7C3AED" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Follow-ups, Activity, Automation Launcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Upcoming Follow-ups */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-white">Upcoming Follow-ups</h2>
            <button
              onClick={() => setActiveSection("followups")}
              className="text-xs text-violet-400 hover:text-violet-300"
            >
              View All
            </button>
          </div>
          <div className="space-y-2.5">
            {upcomingTasks.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">All caught up!</div>
            ) : (
              upcomingTasks.map((t) => {
                const lead = leads.find((l) => l.id === t.leadId);
                const overdue = isOverdue(t.dueDate, t.status);
                return (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-white truncate">{t.title}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1">
                        <Calendar className="h-3 w-3" />
                        <span className={overdue ? "text-rose-400 font-semibold" : ""}>
                          {t.dueDate} {overdue ? "(Overdue)" : ""}
                        </span>
                        {lead && <span>· {lead.company}</span>}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                        t.priority === "High"
                          ? "bg-rose-500/20 text-rose-300"
                          : t.priority === "Medium"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      {t.priority}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-white">Recent Activity</h2>
            <button
              onClick={() => setActiveSection("logs")}
              className="text-xs text-violet-400 hover:text-violet-300"
            >
              View Logs
            </button>
          </div>
          <div className="space-y-3">
            {activities.slice(0, 4).map((a) => (
              <div
                key={a.id}
                onClick={() => {
                  if (a.leadId) {
                    setSelectedLeadId(a.leadId);
                    setActiveSection("leads");
                  }
                }}
                className={`p-2.5 rounded-xl bg-white/[0.02] border border-white/5 ${
                  a.leadId ? "cursor-pointer hover:border-violet-500/40" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-white truncate">{a.title}</span>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {formatRelativeTime(a.timestamp)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{a.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 10-Stage Automation Quick Card */}
        <div className="rounded-2xl bg-gradient-to-br from-violet-900/40 via-[#111833] to-blue-900/30 border border-violet-500/30 p-5 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300 bg-violet-500/15 border border-violet-500/30 px-2.5 py-1 rounded-full">
              <Workflow className="h-3.5 w-3.5" /> 10-Stage Live Engine
            </div>
            <h2 className="text-lg font-bold text-white mt-3">Automation Studio</h2>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Execute real validation, normalization, duplicate checks, 5-factor scoring, smart
              team routing, SLA deadlines, and CRM updates step-by-step.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-black/30 border border-white/10 p-2.5">
                <div className="text-slate-400 text-[10px]">Total Runs</div>
                <div className="text-white font-bold mt-0.5">{automationRuns.length}</div>
              </div>
              <div className="rounded-xl bg-black/30 border border-white/10 p-2.5">
                <div className="text-slate-400 text-[10px]">Success Rate</div>
                <div className="text-emerald-400 font-bold mt-0.5">
                  {metrics.automationRate.toFixed(0)}%
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveSection("automation")}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-violet-600/25 transition"
          >
            Launch Automation Studio <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
