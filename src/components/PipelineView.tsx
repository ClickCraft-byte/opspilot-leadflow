"use client";

import React, { useState } from "react";
import { GripVertical, Flame, ThermometerSun, Snowflake, ArrowRight } from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { PIPELINE_STAGES, PipelineStage } from "@/types";
import { formatCurrency } from "@/lib/format";

export function PipelineView() {
  const { leads, team, currency, moveLeadStage, setSelectedLeadId, setActiveSection, showToast } =
    useLeadFlow();
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<PipelineStage | null>(null);

  const getOwner = (id: string) => team.find((m) => m.id === id);

  const handleDrop = (stage: PipelineStage) => {
    if (draggedLeadId) {
      moveLeadStage(draggedLeadId, stage);
      showToast(`Moved lead to ${stage}`, "success");
    }
    setDraggedLeadId(null);
    setDragOverStage(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Sales Pipeline</h1>
          <p className="text-sm text-slate-400">
            Drag and drop deal cards across all 8 stages. Changes sync instantly with CRM &
            Analytics.
          </p>
        </div>
        <div className="text-xs px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300">
          Active Pipeline Value:{" "}
          <strong className="text-white">
            {formatCurrency(
              leads.filter((l) => l.stage !== "Lost").reduce((s, l) => s + l.budget, 0),
              currency
            )}
          </strong>
        </div>
      </div>

      {/* Horizontal Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage, stageIdx) => {
          const stageLeads = leads.filter((l) => l.stage === stage);
          const stageValue = stageLeads.reduce((s, l) => s + l.budget, 0);
          const isOver = dragOverStage === stage;

          return (
            <div
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={() => handleDrop(stage)}
              className={`w-72 shrink-0 rounded-2xl border p-3 flex flex-col transition ${
                isOver
                  ? "bg-violet-600/15 border-violet-500/60"
                  : "bg-[#0D1326] border-white/10"
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1 pb-3 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{stage}</span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-white/10 text-slate-300">
                      {stageLeads.length}
                    </span>
                  </div>
                  <div className="text-[11px] text-violet-300 mt-0.5">
                    {formatCurrency(stageValue, currency)}
                  </div>
                </div>
              </div>

              {/* Cards */}
              <div className="mt-3 space-y-2.5 flex-1 min-h-[260px]">
                {stageLeads.length === 0 ? (
                  <div className="h-24 rounded-xl border border-dashed border-white/10 flex items-center justify-center text-[11px] text-slate-500">
                    Drop lead here
                  </div>
                ) : (
                  stageLeads.map((lead) => {
                    const owner = getOwner(lead.assignedTo);
                    const nextStage = PIPELINE_STAGES[stageIdx + 1];
                    return (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={() => setDraggedLeadId(lead.id)}
                        onDragEnd={() => {
                          setDraggedLeadId(null);
                          setDragOverStage(null);
                        }}
                        className="rounded-xl bg-[#121933] border border-white/10 hover:border-violet-500/40 p-3 cursor-grab active:cursor-grabbing space-y-2.5 transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => {
                              setSelectedLeadId(lead.id);
                              setActiveSection("leads");
                            }}
                            className="text-left"
                          >
                            <div className="text-xs font-semibold text-white hover:text-violet-300">
                              {lead.fullName}
                            </div>
                            <div className="text-[11px] text-slate-400">{lead.company}</div>
                          </button>
                          <GripVertical className="h-4 w-4 text-slate-600 shrink-0" />
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-300">
                            {formatCurrency(lead.budget, currency)}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                              lead.temperature === "HOT"
                                ? "bg-rose-500/20 text-rose-300"
                                : lead.temperature === "WARM"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-blue-500/20 text-blue-300"
                            }`}
                          >
                            {lead.temperature === "HOT" ? (
                              <Flame className="h-2.5 w-2.5" />
                            ) : lead.temperature === "WARM" ? (
                              <ThermometerSun className="h-2.5 w-2.5" />
                            ) : (
                              <Snowflake className="h-2.5 w-2.5" />
                            )}
                            {lead.score}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`h-5 w-5 rounded-full bg-gradient-to-br ${
                                owner?.avatarColor || "from-slate-500 to-slate-700"
                              } text-[9px] font-bold text-white flex items-center justify-center`}
                            >
                              {owner?.avatarInitials || "?"}
                            </span>
                            <span className="text-[11px] text-slate-400 truncate max-w-[110px]">
                              {owner?.name || "Unassigned"}
                            </span>
                          </div>

                          {nextStage && stage !== "Won" && stage !== "Lost" && (
                            <button
                              onClick={() => {
                                moveLeadStage(lead.id, nextStage);
                                showToast(`Advanced ${lead.fullName} → ${nextStage}`, "success");
                              }}
                              title={`Move to ${nextStage}`}
                              className="inline-flex items-center gap-0.5 text-[10px] text-violet-300 hover:text-white px-1.5 py-0.5 rounded bg-violet-500/15 hover:bg-violet-500/30 transition"
                            >
                              Next <ArrowRight className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
