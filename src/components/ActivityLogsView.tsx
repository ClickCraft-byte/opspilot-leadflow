"use client";

import React, { useState } from "react";
import { ScrollText } from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { formatRelativeTime } from "@/lib/format";

export function ActivityLogsView() {
  const { activities, setSelectedLeadId, setActiveSection } = useLeadFlow();
  const [typeFilter, setTypeFilter] = useState("ALL");

  const filtered =
    typeFilter === "ALL" ? activities : activities.filter((a) => a.type === typeFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Activity Logs</h1>
          <p className="text-sm text-slate-400">
            Complete audit trail of lead creation, stage transitions, score updates, tasks &
            automation runs.
          </p>
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
        >
          <option value="ALL">All Events ({activities.length})</option>
          <option value="lead_created">Lead Created</option>
          <option value="stage_changed">Stage Changed</option>
          <option value="score_updated">Score Recalculated</option>
          <option value="automation_run">Automation Run</option>
          <option value="followup_created">Follow-up Created</option>
          <option value="followup_completed">Follow-up Completed</option>
          <option value="lead_deleted">Lead Deleted</option>
        </select>
      </div>

      <div className="rounded-2xl bg-[#0D1326] border border-white/10 divide-y divide-white/5">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">No activity recorded yet.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                if (item.leadId) {
                  setSelectedLeadId(item.leadId);
                  setActiveSection("leads");
                }
              }}
              className={`p-4 flex items-start justify-between gap-4 ${
                item.leadId ? "cursor-pointer hover:bg-white/[0.02]" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-violet-500/15 text-violet-300 mt-0.5">
                  <ScrollText className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Actor: <span className="text-slate-300">{item.actor}</span> · Type:{" "}
                    <span className="font-mono">{item.type}</span>
                  </div>
                </div>
              </div>
              <span className="text-[11px] text-slate-500 shrink-0">
                {formatRelativeTime(item.timestamp)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
