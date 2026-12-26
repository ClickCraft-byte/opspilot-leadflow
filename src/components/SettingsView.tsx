"use client";

import React from "react";
import { Download, RotateCcw, ShieldAlert, CheckCircle2, CloudOff } from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { CurrencyCode, UserRole } from "@/types";

export function SettingsView() {
  const {
    leads,
    tasks,
    team,
    activities,
    currency,
    setCurrency,
    activeRole,
    setActiveRole,
    resetDemoData,
    showToast,
  } = useLeadFlow();

  const handleBackupJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      leads,
      tasks,
      team,
      activities,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "opspilot-leadflow-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported full workspace JSON backup", "info");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings & Architecture</h1>
        <p className="text-sm text-slate-400">
          Workspace preferences, RBAC preview, data backup, and transparent integration status.
        </p>
      </div>

      {/* Preferences */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-6 space-y-5">
        <h2 className="text-base font-bold text-white">Workspace Preferences</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-2">Display Currency</label>
            <div className="flex gap-2">
              {(["INR", "USD"] as CurrencyCode[]).map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCurrency(c);
                    showToast(`Currency switched to ${c}`, "info");
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition ${
                    currency === c
                      ? "bg-violet-600 text-white border-violet-500"
                      : "bg-white/[0.04] text-slate-300 border-white/10"
                  }`}
                >
                  {c === "INR" ? "₹ INR (Lakhs / Cr)" : "$ USD"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-2">RBAC Role Preview</label>
            <select
              value={activeRole}
              onChange={(e) => {
                setActiveRole(e.target.value as UserRole);
                showToast(`Previewing role: ${e.target.value}`, "info");
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
            >
              <option value="Admin">Admin (Full Workspace Access)</option>
              <option value="Manager">Manager (Team & Pipeline Access)</option>
              <option value="Sales Agent">Sales Agent (Assigned Leads & Tasks)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security & Integration Transparency */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-6 space-y-4">
        <div className="flex items-center gap-2 text-amber-300">
          <ShieldAlert className="h-5 w-5" />
          <h2 className="text-base font-bold text-white">
            Demo Mode vs. Production Readiness Notice
          </h2>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          This deployment runs in <strong>Browser-Local Persistence Mode</strong> using{" "}
          <code className="text-violet-300">localStorage</code>. It does NOT claim production
          authentication or multi-tenant server security until Supabase PostgreSQL + Row Level
          Security (RLS) and server-side auth are connected via <code className="text-violet-300">.env</code>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
            <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Real Working Modules
            </div>
            <p className="text-slate-300 text-[11px]">
              CRM CRUD, 5-Factor Scoring Engine, 8-Stage Drag-and-Drop Kanban, 10-Stage Workflow
              Logic, CSV Validation/Dedupe/Export, Follow-ups, Analytics & localStorage persistence.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
              <CloudOff className="h-4 w-4" /> Simulated External Integrations
            </div>
            <p className="text-slate-300 text-[11px]">
              Stage 4 Company Enrichment (Clearbit/Apollo), Stage 10 External Slack/Email/WhatsApp
              webhooks, and RBAC authentication (requires server backend).
            </p>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white">Workspace Data Backup & Reset</h2>
          <p className="text-xs text-slate-400">
            Export all current records as JSON or restore initial demo data.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleBackupJSON}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-medium text-white"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON Backup
          </button>
          <button
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-semibold text-rose-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}
