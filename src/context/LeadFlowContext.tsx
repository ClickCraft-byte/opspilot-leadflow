"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  ActivityLog,
  ActivityType,
  AppNotification,
  AutomationRun,
  CurrencyCode,
  FollowUpTask,
  Lead,
  NavSection,
  PipelineStage,
  TeamMember,
  UserRole,
} from "@/types";
import { calculateLeadScore } from "@/lib/scoring";
import { generateId } from "@/lib/format";
import {
  SEED_ACTIVITIES,
  SEED_AUTOMATION_RUNS,
  SEED_LEADS,
  SEED_NOTIFICATIONS,
  SEED_TASKS,
  SEED_TEAM,
} from "@/lib/seedData";

const STORAGE_KEY = "opspilot_leadflow_state_v1";

export interface LeadFilterPreset {
  stage?: PipelineStage | "ALL";
  temperature?: "HOT" | "WARM" | "COLD" | "ALL";
  source?: string;
  owner?: string;
  search?: string;
}

interface PersistedState {
  leads: Lead[];
  tasks: FollowUpTask[];
  team: TeamMember[];
  activities: ActivityLog[];
  automationRuns: AutomationRun[];
  notifications: AppNotification[];
  currency: CurrencyCode;
  activeRole: UserRole;
}

interface LeadFlowContextValue extends PersistedState {
  hydrated: boolean;
  activeSection: NavSection;
  setActiveSection: (s: NavSection) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  leadFilterPreset: LeadFilterPreset;
  setLeadFilterPreset: (p: LeadFilterPreset) => void;
  navigateWithLeadFilter: (preset: LeadFilterPreset) => void;
  selectedLeadId: string | null;
  setSelectedLeadId: (id: string | null) => void;
  toast: { message: string; type: "success" | "error" | "info" } | null;
  showToast: (message: string, type?: "success" | "error" | "info") => void;

  // CRUD & Business Logic
  addLead: (
    input: Omit<
      Lead,
      "id" | "score" | "temperature" | "scoreBreakdown" | "createdAt" | "notes" | "transitions"
    >,
    actor?: string
  ) => Lead;
  updateLead: (id: string, patch: Partial<Lead>, actor?: string) => void;
  deleteLead: (id: string, actor?: string) => void;
  bulkUpdateLeads: (ids: string[], patch: Partial<Lead>, actor?: string) => void;
  bulkDeleteLeads: (ids: string[], actor?: string) => void;
  moveLeadStage: (id: string, newStage: PipelineStage, actor?: string) => void;
  addLeadNote: (leadId: string, content: string, author?: string) => void;

  addTask: (
    input: Omit<FollowUpTask, "id" | "createdAt" | "completedAt" | "status">,
    actor?: string
  ) => FollowUpTask;
  updateTask: (id: string, patch: Partial<FollowUpTask>) => void;
  toggleTaskComplete: (id: string, actor?: string) => void;
  deleteTask: (id: string) => void;

  recordAutomationRun: (run: AutomationRun) => void;
  addTeamMember: (member: Omit<TeamMember, "id">) => void;

  markAllNotificationsRead: () => void;
  addNotification: (n: Omit<AppNotification, "id" | "timestamp" | "read">) => void;
  setCurrency: (c: CurrencyCode) => void;
  setActiveRole: (r: UserRole) => void;
  resetDemoData: () => void;
}

const LeadFlowContext = createContext<LeadFlowContextValue | null>(null);

export function LeadFlowProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [leads, setLeads] = useState<Lead[]>(SEED_LEADS);
  const [tasks, setTasks] = useState<FollowUpTask[]>(SEED_TASKS);
  const [team, setTeam] = useState<TeamMember[]>(SEED_TEAM);
  const [activities, setActivities] = useState<ActivityLog[]>(SEED_ACTIVITIES);
  const [automationRuns, setAutomationRuns] = useState<AutomationRun[]>(SEED_AUTOMATION_RUNS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");
  const [activeRole, setActiveRoleState] = useState<UserRole>("Admin");

  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");
  const [leadFilterPreset, setLeadFilterPreset] = useState<LeadFilterPreset>({});
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "success") => {
      setToast({ message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3400);
    },
    []
  );

  // Hydrate from localStorage safely on client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (Array.isArray(parsed.leads)) setLeads(parsed.leads);
        if (Array.isArray(parsed.tasks)) setTasks(parsed.tasks);
        if (Array.isArray(parsed.team) && parsed.team.length > 0) setTeam(parsed.team);
        if (Array.isArray(parsed.activities)) setActivities(parsed.activities);
        if (Array.isArray(parsed.automationRuns)) setAutomationRuns(parsed.automationRuns);
        if (Array.isArray(parsed.notifications)) setNotifications(parsed.notifications);
        if (parsed.currency) setCurrencyState(parsed.currency);
        if (parsed.activeRole) setActiveRoleState(parsed.activeRole);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist on state changes after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      const state: PersistedState = {
        leads,
        tasks,
        team,
        activities,
        automationRuns,
        notifications,
        currency,
        activeRole,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [hydrated, leads, tasks, team, activities, automationRuns, notifications, currency, activeRole]);

  const logActivity = useCallback(
    (type: ActivityType, title: string, description: string, actor = "Aarav Patel", leadId?: string) => {
      const entry: ActivityLog = {
        id: generateId("ACT"),
        type,
        title,
        description,
        leadId,
        actor,
        timestamp: new Date().toISOString(),
      };
      setActivities((prev) => [entry, ...prev].slice(0, 200));
    },
    []
  );

  const addNotification = useCallback(
    (n: Omit<AppNotification, "id" | "timestamp" | "read">) => {
      const item: AppNotification = {
        ...n,
        id: generateId("NOTIF"),
        read: false,
        timestamp: new Date().toISOString(),
      };
      setNotifications((prev) => [item, ...prev].slice(0, 50));
    },
    []
  );

  const addLead = useCallback(
    (
      input: Omit<
        Lead,
        "id" | "score" | "temperature" | "scoreBreakdown" | "createdAt" | "notes" | "transitions"
      >,
      actor = "Aarav Patel"
    ): Lead => {
      const scoreRes = calculateLeadScore({
        budget: input.budget,
        buyingIntent: input.buyingIntent,
        purchaseTimeline: input.purchaseTimeline,
        industry: input.industry,
        company: input.company,
        website: input.website,
        engagement: input.engagement,
      });
      const now = new Date().toISOString();
      const newLead: Lead = {
        ...input,
        id: `LD-${Math.floor(1000 + Math.random() * 9000)}`,
        score: scoreRes.total,
        temperature: scoreRes.temperature,
        scoreBreakdown: scoreRes.breakdown,
        createdAt: now,
        notes: [],
        transitions: [
          {
            id: generateId("TR"),
            fromStage: null,
            toStage: input.stage,
            timestamp: now,
            changedBy: actor,
          },
        ],
      };
      setLeads((prev) => [newLead, ...prev]);
      logActivity(
        "lead_created",
        `Lead added: ${newLead.fullName}`,
        `${newLead.company} · Score ${newLead.score}/100 (${newLead.temperature}) · Source: ${newLead.source}`,
        actor,
        newLead.id
      );
      if (newLead.temperature === "HOT") {
        addNotification({
          title: "New HOT Lead Captured",
          message: `${newLead.fullName} (${newLead.company}) scored ${newLead.score}/100.`,
          type: "success",
        });
      }
      return newLead;
    },
    [logActivity, addNotification]
  );

  const updateLead = useCallback(
    (id: string, patch: Partial<Lead>, actor = "Aarav Patel") => {
      setLeads((prev) =>
        prev.map((lead) => {
          if (lead.id !== id) return lead;
          const merged = { ...lead, ...patch };
          const scoreRes = calculateLeadScore({
            budget: merged.budget,
            buyingIntent: merged.buyingIntent,
            purchaseTimeline: merged.purchaseTimeline,
            industry: merged.industry,
            company: merged.company,
            website: merged.website,
            engagement: merged.engagement,
          });
          const transitions =
            patch.stage && patch.stage !== lead.stage
              ? [
                  ...lead.transitions,
                  {
                    id: generateId("TR"),
                    fromStage: lead.stage,
                    toStage: patch.stage,
                    timestamp: new Date().toISOString(),
                    changedBy: actor,
                  },
                ]
              : lead.transitions;

          if (scoreRes.total !== lead.score) {
            logActivity(
              "score_updated",
              `Score recalculated: ${merged.fullName}`,
              `Score changed from ${lead.score} (${lead.temperature}) → ${scoreRes.total} (${scoreRes.temperature})`,
              actor,
              id
            );
          } else {
            logActivity(
              "lead_updated",
              `Lead updated: ${merged.fullName}`,
              `Updated details for ${merged.company}.`,
              actor,
              id
            );
          }

          return {
            ...merged,
            score: scoreRes.total,
            temperature: scoreRes.temperature,
            scoreBreakdown: scoreRes.breakdown,
            transitions,
          };
        })
      );
    },
    [logActivity]
  );

  const moveLeadStage = useCallback(
    (id: string, newStage: PipelineStage, actor = "Aarav Patel") => {
      setLeads((prev) =>
        prev.map((lead) => {
          if (lead.id !== id || lead.stage === newStage) return lead;
          const now = new Date().toISOString();
          logActivity(
            "stage_changed",
            `Pipeline moved: ${lead.fullName} → ${newStage}`,
            `${lead.company} transitioned from ${lead.stage} to ${newStage}.`,
            actor,
            id
          );
          if (newStage === "Won") {
            addNotification({
              title: "Deal Won!",
              message: `${lead.company} (${lead.fullName}) closed as Won.`,
              type: "success",
            });
          }
          return {
            ...lead,
            stage: newStage,
            lastContactedAt: now,
            transitions: [
              ...lead.transitions,
              {
                id: generateId("TR"),
                fromStage: lead.stage,
                toStage: newStage,
                timestamp: now,
                changedBy: actor,
              },
            ],
          };
        })
      );
    },
    [logActivity, addNotification]
  );

  const deleteLead = useCallback(
    (id: string, actor = "Aarav Patel") => {
      const target = leads.find((l) => l.id === id);
      setLeads((prev) => prev.filter((l) => l.id !== id));
      setTasks((prev) => prev.filter((t) => t.leadId !== id));
      if (selectedLeadId === id) setSelectedLeadId(null);
      if (target) {
        logActivity(
          "lead_deleted",
          `Lead deleted: ${target.fullName}`,
          `Removed ${target.company} and associated follow-up tasks safely.`,
          actor,
          id
        );
      }
      showToast("Lead and linked tasks deleted", "info");
    },
    [leads, selectedLeadId, logActivity, showToast]
  );

  const bulkUpdateLeads = useCallback(
    (ids: string[], patch: Partial<Lead>, actor = "Aarav Patel") => {
      const idSet = new Set(ids);
      const now = new Date().toISOString();
      setLeads((prev) =>
        prev.map((lead) => {
          if (!idSet.has(lead.id)) return lead;
          const transitions =
            patch.stage && patch.stage !== lead.stage
              ? [
                  ...lead.transitions,
                  {
                    id: generateId("TR"),
                    fromStage: lead.stage,
                    toStage: patch.stage,
                    timestamp: now,
                    changedBy: actor,
                  },
                ]
              : lead.transitions;
          return { ...lead, ...patch, transitions };
        })
      );
      logActivity(
        "lead_updated",
        `Bulk updated ${ids.length} leads`,
        `Applied bulk update (${Object.keys(patch).join(", ")}) to ${ids.length} records.`,
        actor
      );
      showToast(`Updated ${ids.length} leads`, "success");
    },
    [logActivity, showToast]
  );

  const bulkDeleteLeads = useCallback(
    (ids: string[], actor = "Aarav Patel") => {
      const idSet = new Set(ids);
      setLeads((prev) => prev.filter((l) => !idSet.has(l.id)));
      setTasks((prev) => prev.filter((t) => !idSet.has(t.leadId)));
      logActivity(
        "lead_deleted",
        `Bulk deleted ${ids.length} leads`,
        `Removed ${ids.length} leads and their associated tasks.`,
        actor
      );
      showToast(`Deleted ${ids.length} leads`, "info");
    },
    [logActivity, showToast]
  );

  const addLeadNote = useCallback(
    (leadId: string, content: string, author = "Aarav Patel") => {
      const now = new Date().toISOString();
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                lastContactedAt: now,
                notes: [
                  { id: generateId("NT"), content, author, createdAt: now },
                  ...l.notes,
                ],
              }
            : l
        )
      );
      logActivity("note_added", "Note added to lead", content.slice(0, 90), author, leadId);
    },
    [logActivity]
  );

  const addTask = useCallback(
    (
      input: Omit<FollowUpTask, "id" | "createdAt" | "completedAt" | "status">,
      actor = "Aarav Patel"
    ): FollowUpTask => {
      const task: FollowUpTask = {
        ...input,
        id: generateId("TSK"),
        status: "Pending",
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      setTasks((prev) => [task, ...prev]);
      setLeads((prev) =>
        prev.map((l) => (l.id === input.leadId ? { ...l, nextFollowUpAt: input.dueDate } : l))
      );
      logActivity(
        "followup_created",
        `Follow-up scheduled: ${task.title}`,
        `Due ${task.dueDate} · Priority: ${task.priority}`,
        actor,
        input.leadId
      );
      return task;
    },
    [logActivity]
  );

  const updateTask = useCallback((id: string, patch: Partial<FollowUpTask>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const toggleTaskComplete = useCallback(
    (id: string, actor = "Aarav Patel") => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const nextStatus = t.status === "Completed" ? "Pending" : "Completed";
          if (nextStatus === "Completed") {
            logActivity(
              "followup_completed",
              `Follow-up completed: ${t.title}`,
              `Marked complete by ${actor}.`,
              actor,
              t.leadId
            );
          }
          return {
            ...t,
            status: nextStatus,
            completedAt: nextStatus === "Completed" ? new Date().toISOString() : null,
          };
        })
      );
    },
    [logActivity]
  );

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const recordAutomationRun = useCallback(
    (run: AutomationRun) => {
      setAutomationRuns((prev) => [run, ...prev].slice(0, 30));
      logActivity(
        "automation_run",
        `Automation ${run.status === "completed" ? "Completed" : "Failed"}: ${run.leadName}`,
        `Scenario: ${run.scenario} (${run.id})`,
        "Automation Engine",
        run.createdLeadId
      );
    },
    [logActivity]
  );

  const addTeamMember = useCallback(
    (member: Omit<TeamMember, "id">) => {
      const created: TeamMember = { ...member, id: generateId("tm") };
      setTeam((prev) => [...prev, created]);
      showToast(`Added ${created.name} to team`, "success");
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const navigateWithLeadFilter = useCallback((preset: LeadFilterPreset) => {
    setLeadFilterPreset(preset);
    setActiveSection("leads");
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setLeads(SEED_LEADS);
    setTasks(SEED_TASKS);
    setTeam(SEED_TEAM);
    setActivities(SEED_ACTIVITIES);
    setAutomationRuns(SEED_AUTOMATION_RUNS);
    setNotifications(SEED_NOTIFICATIONS);
    setCurrencyState("INR");
    setActiveRoleState("Admin");
    showToast("Demo data restored to defaults", "info");
  }, [showToast]);

  return (
    <LeadFlowContext.Provider
      value={{
        hydrated,
        leads,
        tasks,
        team,
        activities,
        automationRuns,
        notifications,
        currency,
        activeRole,
        activeSection,
        setActiveSection,
        globalSearch,
        setGlobalSearch,
        leadFilterPreset,
        setLeadFilterPreset,
        navigateWithLeadFilter,
        selectedLeadId,
        setSelectedLeadId,
        toast,
        showToast,
        addLead,
        updateLead,
        deleteLead,
        bulkUpdateLeads,
        bulkDeleteLeads,
        moveLeadStage,
        addLeadNote,
        addTask,
        updateTask,
        toggleTaskComplete,
        deleteTask,
        recordAutomationRun,
        addTeamMember,
        markAllNotificationsRead,
        addNotification,
        setCurrency: setCurrencyState,
        setActiveRole: setActiveRoleState,
        resetDemoData,
      }}
    >
      {children}
    </LeadFlowContext.Provider>
  );
}

export function useLeadFlow() {
  const ctx = useContext(LeadFlowContext);
  if (!ctx) throw new Error("useLeadFlow must be used inside LeadFlowProvider");
  return ctx;
}
