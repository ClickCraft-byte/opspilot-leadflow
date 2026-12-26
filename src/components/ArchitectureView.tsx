"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Database,
  Layers,
  Cpu,
  Globe,
  ShieldCheck,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { calculateLeadScore } from "@/lib/scoring";
import { BuyingIntent, EngagementLevel, INDUSTRIES, PurchaseTimeline } from "@/types";

export function ArchitectureView() {
  // Interactive Lead Scoring Simulator
  const [simBudget, setSimBudget] = useState(350000);
  const [simIntent, setSimIntent] = useState<BuyingIntent>("High");
  const [simTimeline, setSimTimeline] = useState<PurchaseTimeline>("Immediate (< 30 days)");
  const [simIndustry, setSimIndustry] = useState("SaaS & Technology");
  const [simEngagement, setSimEngagement] = useState<EngagementLevel>("High");

  const simScore = useMemo(
    () =>
      calculateLeadScore({
        budget: simBudget,
        buyingIntent: simIntent,
        purchaseTimeline: simTimeline,
        industry: simIndustry,
        company: "Demo Corp",
        website: "democorp.io",
        engagement: simEngagement,
      }),
    [simBudget, simIntent, simTimeline, simIndustry, simEngagement]
  );

  const archLayers = [
    {
      title: "Frontend Layer",
      tech: "Next.js App Router · React · TypeScript · Tailwind · Recharts",
      icon: Layers,
      accent: "border-violet-500/40 bg-violet-500/10 text-violet-300",
    },
    {
      title: "Business Logic",
      tech: "5-Factor Scoring Engine · 10-Stage Workflow Engine · CSV Validator",
      icon: Cpu,
      accent: "border-blue-500/40 bg-blue-500/10 text-blue-300",
    },
    {
      title: "State & API Layer",
      tech: "LeadFlowContext (Demo) → Next.js Route Handlers + RBAC (Prod)",
      icon: ShieldCheck,
      accent: "border-cyan-500/40 bg-cyan-500/10 text-cyan-300",
    },
    {
      title: "Persistence",
      tech: "localStorage (Demo) → Supabase PostgreSQL + RLS (Prod)",
      icon: Database,
      accent: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    },
    {
      title: "External Integrations",
      tech: "Resend Email · WhatsApp Business API · Clearbit/Apollo · Slack",
      icon: Globe,
      accent: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    },
  ];

  const lifecycle = [
    "Enquiry Received",
    "Qualified",
    "Contacted",
    "Meeting Scheduled",
    "Proposal Sent",
    "Negotiation",
    "Won / Lost",
  ];

  const roadmap = [
    { phase: "Phase 1", title: "Design System & Dashboard", status: "Completed" },
    { phase: "Phase 2", title: "CRM CRUD & Validation", status: "Completed" },
    { phase: "Phase 3", title: "Lead Scoring & Kanban Pipeline", status: "Completed" },
    { phase: "Phase 4", title: "10-Stage Automation Engine", status: "Completed" },
    { phase: "Phase 5", title: "Follow-ups, Analytics & Team", status: "Completed" },
    { phase: "Phase 6", title: "Supabase RLS & Production APIs", status: "Production Ready Blueprint" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          System Architecture & Visual Diagrams
        </h1>
        <p className="text-sm text-slate-400">
          Interactive diagrams reflecting OpsPilot LeadFlow&apos;s real scoring engine, data flow,
          lifecycle, and production migration architecture.
        </p>
      </div>

      {/* 1. System Architecture Diagram */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-4">
        <h2 className="text-base font-bold text-white">1. System Architecture Flow</h2>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 items-center">
          {archLayers.map((layer, i) => {
            const Icon = layer.icon;
            return (
              <div key={layer.title} className="flex items-center gap-2">
                <div className={`flex-1 rounded-2xl border p-4 ${layer.accent}`}>
                  <Icon className="h-5 w-5 mb-2" />
                  <div className="text-xs font-bold text-white">{layer.title}</div>
                  <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    {layer.tech}
                  </div>
                </div>
                {i < archLayers.length - 1 && (
                  <ArrowRight className="hidden lg:block h-4 w-4 text-slate-500 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Lead Lifecycle Diagram */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-4">
        <h2 className="text-base font-bold text-white">2. Lead Lifecycle Progression</h2>
        <div className="flex flex-wrap items-center gap-2">
          {lifecycle.map((step, i) => (
            <React.Fragment key={step}>
              <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-violet-500/30 text-xs font-semibold text-white">
                <span className="text-violet-400 mr-1.5">{i + 1}.</span>
                {step}
              </div>
              {i < lifecycle.length - 1 && <ArrowRight className="h-4 w-4 text-violet-400" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 3. Interactive Lead Scoring Engine Diagram */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="h-4 w-4 text-violet-400" /> 3. Interactive 5-Factor Lead Scoring
              Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Adjust inputs to see how the exact production scoring engine computes 0–100 scores.
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-violet-600/20 border border-violet-500/40 text-sm font-bold text-white">
            Score: {simScore.total}/100 ·{" "}
            <span
              className={
                simScore.temperature === "HOT"
                  ? "text-rose-400"
                  : simScore.temperature === "WARM"
                  ? "text-amber-300"
                  : "text-blue-400"
              }
            >
              {simScore.temperature}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 text-xs">
            <div>
              <label className="flex justify-between text-slate-300 mb-1">
                <span>Estimated Budget (25 pts)</span>
                <span className="font-mono text-white">₹{simBudget.toLocaleString("en-IN")}</span>
              </label>
              <input
                type="range"
                min={20000}
                max={800000}
                step={20000}
                value={simBudget}
                onChange={(e) => setSimBudget(Number(e.target.value))}
                className="w-full accent-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Buying Intent (25 pts)</label>
                <select
                  value={simIntent}
                  onChange={(e) => setSimIntent(e.target.value as BuyingIntent)}
                  className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Purchase Timeline (20 pts)</label>
                <select
                  value={simTimeline}
                  onChange={(e) => setSimTimeline(e.target.value as PurchaseTimeline)}
                  className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-white"
                >
                  <option value="Immediate (< 30 days)">Immediate (&lt; 30 days)</option>
                  <option value="1-3 Months">1-3 Months</option>
                  <option value="3-6 Months">3-6 Months</option>
                  <option value="6+ Months">6+ Months</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Industry Fit (15 pts)</label>
                <select
                  value={simIndustry}
                  onChange={(e) => setSimIndustry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-white"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Engagement (15 pts)</label>
                <select
                  value={simEngagement}
                  onChange={(e) => setSimEngagement(e.target.value as EngagementLevel)}
                  className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-white"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            {(
              [
                ["Budget", simScore.breakdown.budget],
                ["Buying Intent", simScore.breakdown.intent],
                ["Timeline", simScore.breakdown.timeline],
                ["Company Fit", simScore.breakdown.companyFit],
                ["Engagement", simScore.breakdown.engagement],
              ] as const
            ).map(([label, f]) => (
              <div key={label}>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-200 font-medium">{label}</span>
                  <span className="font-mono text-violet-300">
                    {f.score}/{f.max}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all"
                    style={{ width: `${(f.score / f.max) * 100}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{f.reason}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Data Flow & Development Roadmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-3">
          <h2 className="text-base font-bold text-white">4. Interconnected Module Data Flow</h2>
          <p className="text-xs text-slate-400">
            All modules read and mutate a single unified LeadFlow store:
          </p>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <strong className="text-violet-300">Lead Gen / Automation</strong> → validates,
              scores & creates leads → updates <strong className="text-white">CRM & Dashboard</strong>.
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <strong className="text-blue-300">Sales Pipeline (Kanban)</strong> → records stage
              transitions → updates <strong className="text-white">Conversion & Revenue Analytics</strong>.
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <strong className="text-emerald-300">Follow-up Manager</strong> → links tasks to
              leads → updates <strong className="text-white">Pending Counts & Activity Logs</strong>.
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-3">
          <h2 className="text-base font-bold text-white">5. Development Roadmap</h2>
          <div className="space-y-2">
            {roadmap.map((r) => (
              <div
                key={r.phase}
                className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono text-violet-400 mr-2">{r.phase}</span>
                  <span className="text-white font-medium">{r.title}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
