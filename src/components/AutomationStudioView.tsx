"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Terminal,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Cpu,
} from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import {
  SAMPLE_WORKFLOW_SCENARIOS,
  StageContext,
  WorkflowSamplePayload,
  createInitialStages,
  executeAutomationStage,
} from "@/lib/automation";
import { AutomationRun, AutomationStageResult } from "@/types";
import { generateId, formatRelativeTime } from "@/lib/format";

export function AutomationStudioView() {
  const {
    leads,
    team,
    automationRuns,
    addLead,
    addTask,
    addNotification,
    recordAutomationRun,
    showToast,
  } = useLeadFlow();

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    SAMPLE_WORKFLOW_SCENARIOS[0].id
  );
  const [stages, setStages] = useState<AutomationStageResult[]>(createInitialStages());
  const [engineState, setEngineState] = useState<
    "idle" | "running" | "paused" | "completed" | "failed"
  >("idle");
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const [selectedStageNum, setSelectedStageNum] = useState<number>(1);
  const [logs, setLogs] = useState<
    { timestamp: string; level: "info" | "success" | "warn" | "error"; message: string }[]
  >([]);

  const ctxRef = useRef<StageContext | null>(null);
  const pausedRef = useRef<boolean>(false);
  const runningRef = useRef<boolean>(false);
  const runIdRef = useRef<string>("");
  const startedAtRef = useRef<string>("");

  const scenario: WorkflowSamplePayload =
    SAMPLE_WORKFLOW_SCENARIOS.find((s) => s.id === selectedScenarioId) ||
    SAMPLE_WORKFLOW_SCENARIOS[0];

  const appendLog = (level: "info" | "success" | "warn" | "error", message: string) => {
    setLogs((prev) => [
      ...prev,
      { timestamp: new Date().toISOString(), level, message },
    ]);
  };

  const resetWorkflow = () => {
    pausedRef.current = false;
    runningRef.current = false;
    setEngineState("idle");
    setStages(createInitialStages());
    setCurrentStageIdx(0);
    setSelectedStageNum(1);
    setLogs([]);
    ctxRef.current = null;
  };

  useEffect(() => {
    return () => {
      runningRef.current = false;
    };
  }, []);

  const runFromStage = async (startIdx: number) => {
    runningRef.current = true;
    pausedRef.current = false;
    setEngineState("running");

    let localStages = [...stages];
    if (startIdx === 0) {
      localStages = createInitialStages();
      setStages(localStages);
      setLogs([]);
      runIdRef.current = generateId("RUN");
      startedAtRef.current = new Date().toISOString();
      ctxRef.current = { raw: { ...scenario } };
      appendLog("info", `Started workflow ${runIdRef.current} — Scenario: ${scenario.label}`);
    } else {
      appendLog("info", `Resumed workflow at Stage ${startIdx + 1}`);
    }

    const localLogs: AutomationRun["logs"] = [
      {
        timestamp: new Date().toISOString(),
        level: "info",
        message: `Workflow ${runIdRef.current} running for ${scenario.email}`,
      },
    ];

    for (let i = startIdx; i < localStages.length; i++) {
      if (!runningRef.current) return;
      if (pausedRef.current) {
        setCurrentStageIdx(i);
        setEngineState("paused");
        appendLog("warn", `Execution paused before Stage ${i + 1}`);
        return;
      }

      const stageNum = i + 1;
      setCurrentStageIdx(i);
      setSelectedStageNum(stageNum);

      const stageStart = Date.now();
      const stageStartISO = new Date().toISOString();

      localStages = localStages.map((s, idx) =>
        idx === i ? { ...s, status: "running", startedAt: stageStartISO, error: null } : s
      );
      setStages(localStages);
      appendLog("info", `[Stage ${stageNum}] Executing: ${localStages[i].name}...`);

      // Controlled async step so users observe real execution & can pause mid-flight
      await new Promise((r) => setTimeout(r, 420));

      if (!runningRef.current) return;
      if (pausedRef.current) {
        localStages = localStages.map((s, idx) =>
          idx === i ? { ...s, status: "pending" } : s
        );
        setStages(localStages);
        setCurrentStageIdx(i);
        setEngineState("paused");
        appendLog("warn", `Paused before completing Stage ${stageNum}`);
        return;
      }

      const result = executeAutomationStage(stageNum, ctxRef.current!, leads, team);
      const durationMs = Date.now() - stageStart;
      const completedISO = new Date().toISOString();

      if (!result.ok) {
        localStages = localStages.map((s, idx) =>
          idx === i
            ? {
                ...s,
                status: "failed",
                completedAt: completedISO,
                durationMs,
                error: result.error || "Unknown stage failure",
              }
            : s
        );
        setStages(localStages);
        setEngineState("failed");
        runningRef.current = false;
        const errMsg = `[Stage ${stageNum}] FAILED: ${result.error}`;
        appendLog("error", errMsg);
        localLogs.push({ timestamp: completedISO, level: "error", message: errMsg });

        recordAutomationRun({
          id: runIdRef.current,
          leadName: scenario.fullName.trim(),
          leadEmail: scenario.email.trim(),
          scenario: scenario.label,
          status: "failed",
          startedAt: startedAtRef.current,
          completedAt: completedISO,
          stages: localStages,
          logs: localLogs,
        });
        showToast(`Workflow halted safely at Stage ${stageNum}`, "error");
        return;
      }

      localStages = localStages.map((s, idx) =>
        idx === i
          ? {
              ...s,
              status: "success",
              completedAt: completedISO,
              durationMs,
              output: result.output || {},
            }
          : s
      );
      setStages(localStages);
      const okMsg = `[Stage ${stageNum}] Completed in ${durationMs}ms`;
      appendLog("success", okMsg);
      localLogs.push({ timestamp: completedISO, level: "success", message: okMsg });
    }

    // Stage 10 succeeded -> Commit actual Lead + Follow-up Task to live store
    const ctx = ctxRef.current!;
    const finalPayload = ctx.normalized || ctx.raw;
    const createdLead = addLead(
      {
        fullName: finalPayload.fullName,
        email: finalPayload.email,
        phone: finalPayload.phone,
        company: finalPayload.company,
        website: finalPayload.website,
        jobTitle: finalPayload.jobTitle,
        source: finalPayload.source,
        industry: finalPayload.industry,
        budget: finalPayload.budget,
        requirements: finalPayload.requirements,
        buyingIntent: finalPayload.buyingIntent,
        purchaseTimeline: finalPayload.purchaseTimeline,
        engagement: finalPayload.engagement,
        assignedTo: ctx.assignedMember?.id || team[0]?.id || "tm-1",
        stage: ctx.qualification?.qualified ? "Qualified" : "New",
        lastContactedAt: null,
        nextFollowUpAt: ctx.followUpPlan?.dueDate || null,
      },
      "Automation Studio"
    );

    if (ctx.followUpPlan) {
      addTask(
        {
          leadId: createdLead.id,
          title: ctx.followUpPlan.title,
          description: `Auto-scheduled by 10-Stage Workflow (${runIdRef.current}). SLA Priority: ${ctx.sla?.priority}`,
          dueDate: ctx.followUpPlan.dueDate,
          priority: ctx.followUpPlan.priority,
          assignedTo: createdLead.assignedTo,
        },
        "Automation Studio"
      );
    }

    addNotification({
      title: "Automation Workflow Completed",
      message: `${createdLead.fullName} (${createdLead.temperature}, ${createdLead.score}/100) added to CRM & routed to ${ctx.assignedMember?.name}.`,
      type: "success",
    });

    const endISO = new Date().toISOString();
    recordAutomationRun({
      id: runIdRef.current,
      leadName: createdLead.fullName,
      leadEmail: createdLead.email,
      scenario: scenario.label,
      status: "completed",
      startedAt: startedAtRef.current,
      completedAt: endISO,
      stages: localStages,
      logs: localLogs,
      createdLeadId: createdLead.id,
    });

    runningRef.current = false;
    setEngineState("completed");
    appendLog("success", `CRM Updated: Created ${createdLead.id} & scheduled follow-up task.`);
    showToast(`Workflow complete! Created lead ${createdLead.id}`, "success");
  };

  const handlePause = () => {
    pausedRef.current = true;
  };

  const completedCount = stages.filter((s) => s.status === "success").length;
  const progressPct = Math.round((completedCount / stages.length) * 100);
  const inspectedStage = stages.find((s) => s.stageNumber === selectedStageNum) || stages[0];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300 bg-violet-500/15 border border-violet-500/30 px-2.5 py-0.5 rounded-full mb-1">
            <Cpu className="h-3 w-3" /> Real 10-Stage Execution Engine
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Automation Studio</h1>
          <p className="text-sm text-slate-400">
            Executes real validation, normalization, deduplication, 5-factor scoring, smart
            routing, SLA calculation & live CRM creation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            disabled={engineState === "running"}
            value={selectedScenarioId}
            onChange={(e) => {
              setSelectedScenarioId(e.target.value);
              resetWorkflow();
            }}
            className="px-3 py-2 rounded-xl bg-[#111830] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-500"
          >
            {SAMPLE_WORKFLOW_SCENARIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          {engineState === "idle" || engineState === "completed" || engineState === "failed" ? (
            <button
              onClick={() => runFromStage(0)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition"
            >
              <Play className="h-3.5 w-3.5" /> Start Workflow
            </button>
          ) : engineState === "running" ? (
            <button
              onClick={handlePause}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition"
            >
              <Pause className="h-3.5 w-3.5" /> Pause
            </button>
          ) : (
            <button
              onClick={() => runFromStage(currentStageIdx)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition"
            >
              <Play className="h-3.5 w-3.5" /> Resume (Stage {currentStageIdx + 1})
            </button>
          )}

          <button
            onClick={resetWorkflow}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 hover:bg-white/10 text-xs text-slate-300 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      {/* Scenario info & Progress Bar */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-white">{scenario.label}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{scenario.description}</div>
        </div>
        <div className="w-full sm:w-64 shrink-0">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-400">
              Progress ({completedCount}/{stages.length} stages)
            </span>
            <span className="font-bold text-violet-300">{progressPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                engineState === "failed"
                  ? "bg-rose-500"
                  : engineState === "completed"
                  ? "bg-emerald-500"
                  : "bg-gradient-to-r from-violet-500 to-blue-500"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive 10-Node Dot-Grid Workflow Canvas */}
      <div className="rounded-2xl border border-white/10 bg-[#070B16] dot-grid p-5 overflow-x-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 min-w-[300px]">
          {stages.map((stage, idx) => {
            const isSelected = selectedStageNum === stage.stageNumber;
            const statusStyle =
              stage.status === "success"
                ? "border-emerald-500/50 bg-emerald-500/[0.07]"
                : stage.status === "running"
                ? "border-violet-500 bg-violet-500/15 shadow-lg shadow-violet-600/25 ring-1 ring-violet-400/50"
                : stage.status === "failed"
                ? "border-rose-500/70 bg-rose-500/10"
                : "border-white/10 bg-[#0E1426]/90";

            return (
              <div key={stage.key} className="relative flex items-center">
                <button
                  onClick={() => setSelectedStageNum(stage.stageNumber)}
                  className={`w-full text-left rounded-2xl border p-3.5 transition-all ${statusStyle} ${
                    isSelected ? "ring-2 ring-violet-400" : "hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Stage {stage.stageNumber}
                    </span>
                    {stage.status === "success" && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    )}
                    {stage.status === "running" && (
                      <Loader2 className="h-4 w-4 text-violet-400 animate-spin shrink-0" />
                    )}
                    {stage.status === "failed" && (
                      <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                    )}
                    {stage.status === "pending" && (
                      <Clock className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs font-semibold text-white mt-1.5 leading-snug">
                    {stage.name}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">
                      {stage.durationMs !== null ? `${stage.durationMs}ms` : stage.status}
                    </span>
                    {stage.isSimulatedIntegration && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                        Simulated
                      </span>
                    )}
                  </div>
                </button>

                {idx < stages.length - 1 && (idx + 1) % 5 !== 0 && (
                  <ArrowRight
                    className={`hidden lg:block h-4 w-4 shrink-0 mx-0.5 ${
                      stage.status === "success"
                        ? "text-emerald-400"
                        : stage.status === "running"
                        ? "text-violet-400 animate-pulse"
                        : "text-slate-600"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage Inspector + Live Console Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Inspector */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              Stage {inspectedStage.stageNumber} Inspector: {inspectedStage.name}
            </h2>
            <span className="text-[11px] uppercase font-semibold px-2 py-0.5 rounded-md bg-white/10 text-slate-200">
              {inspectedStage.status}
            </span>
          </div>
          <p className="text-xs text-slate-400">{inspectedStage.description}</p>

          {inspectedStage.error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{inspectedStage.error}</span>
            </div>
          )}

          <div className="rounded-xl bg-[#070B16] border border-white/10 p-3.5 font-mono text-[11px] text-emerald-300 overflow-x-auto max-h-56 overflow-y-auto">
            {inspectedStage.output
              ? JSON.stringify(inspectedStage.output, null, 2)
              : "// Run the workflow to inspect stage output payload"}
          </div>
        </div>

        {/* Live Logs */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="h-4 w-4 text-blue-400" /> Live Execution Logs
            </h2>
            <span className="text-[11px] text-slate-400">{logs.length} entries</span>
          </div>
          <div className="flex-1 rounded-xl bg-[#070B16] border border-white/10 p-3.5 font-mono text-[11px] space-y-1.5 max-h-64 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-slate-500">Ready. Select a scenario and click Start Workflow.</div>
            ) : (
              logs.map((l, i) => (
                <div
                  key={i}
                  className={
                    l.level === "error"
                      ? "text-rose-400"
                      : l.level === "success"
                      ? "text-emerald-400"
                      : l.level === "warn"
                      ? "text-amber-300"
                      : "text-slate-300"
                  }
                >
                  <span className="text-slate-500 mr-2">
                    {new Date(l.timestamp).toLocaleTimeString()}
                  </span>
                  {l.message}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Run History */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-5">
        <h2 className="text-sm font-bold text-white mb-3">Recent Execution History</h2>
        <div className="space-y-2">
          {automationRuns.slice(0, 6).map((run) => (
            <div
              key={run.id}
              className="p-3 rounded-xl bg-white/[0.02] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-mono text-violet-400 mr-2">{run.id}</span>
                <span className="font-semibold text-white">{run.leadName}</span>
                <span className="text-slate-400 ml-2">({run.scenario})</span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase ${
                    run.status === "completed"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-rose-500/20 text-rose-300"
                  }`}
                >
                  {run.status}
                </span>
                <span className="text-[11px] text-slate-500">
                  {formatRelativeTime(run.startedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
