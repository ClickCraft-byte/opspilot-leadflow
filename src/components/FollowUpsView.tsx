"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  AlertCircle,
  Calendar,
  Clock,
  X,
} from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { TaskPriority } from "@/types";
import { isOverdue } from "@/lib/format";

export function FollowUpsView() {
  const {
    tasks,
    leads,
    team,
    addTask,
    toggleTaskComplete,
    deleteTask,
    setSelectedLeadId,
    setActiveSection,
    showToast,
  } = useLeadFlow();

  const [statusFilter, setStatusFilter] = useState<"ALL" | "Pending" | "Completed" | "Overdue">("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    leadId: leads[0]?.id || "",
    title: "",
    description: "",
    dueDate: new Date().toISOString().slice(0, 10),
    priority: "High" as TaskPriority,
    assignedTo: team[0]?.id || "tm-1",
  });

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => {
        if (statusFilter === "Pending" && t.status !== "Pending") return false;
        if (statusFilter === "Completed" && t.status !== "Completed") return false;
        if (statusFilter === "Overdue" && !isOverdue(t.dueDate, t.status)) return false;
        if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks, statusFilter, priorityFilter]);

  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;
  const pendingCount = tasks.filter((t) => t.status === "Pending").length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.leadId) return;
    addTask(form);
    showToast("Follow-up task scheduled", "success");
    setModalOpen(false);
    setForm({
      leadId: leads[0]?.id || "",
      title: "",
      description: "",
      dueDate: new Date().toISOString().slice(0, 10),
      priority: "High",
      assignedTo: team[0]?.id || "tm-1",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Follow-up Management</h1>
          <p className="text-sm text-slate-400">
            Track scheduled outreach, overdue SLAs, and in-app reminders linked directly to CRM
            leads.
          </p>
        </div>
        <button
          onClick={() => {
            setForm((f) => ({ ...f, leadId: leads[0]?.id || "" }));
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-xs font-semibold text-white shadow-lg shadow-violet-600/20"
        >
          <Plus className="h-4 w-4" /> Schedule Follow-up
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4">
          <div className="text-xs text-slate-400">Pending Tasks</div>
          <div className="text-2xl font-bold text-white mt-1">{pendingCount}</div>
        </div>
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-4">
          <div className="text-xs text-rose-300 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" /> Overdue Tasks
          </div>
          <div className="text-2xl font-bold text-rose-200 mt-1">{overdueCount}</div>
        </div>
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4">
          <div className="text-xs text-emerald-300">Completed Tasks</div>
          <div className="text-2xl font-bold text-emerald-200 mt-1">{completedCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {(["ALL", "Pending", "Overdue", "Completed"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition ${
              statusFilter === s
                ? "bg-violet-600 text-white border-violet-500"
                : "bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]"
            }`}
          >
            {s}
          </button>
        ))}

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="ml-auto px-3 py-1.5 rounded-xl bg-[#111830] border border-white/10 text-xs text-slate-200"
        >
          <option value="ALL">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl bg-[#0D1326] border border-white/10 py-14 text-center text-sm text-slate-400">
            No follow-up tasks match this filter.
          </div>
        ) : (
          filteredTasks.map((task) => {
            const lead = leads.find((l) => l.id === task.leadId);
            const owner = team.find((m) => m.id === task.assignedTo);
            const overdue = isOverdue(task.dueDate, task.status);
            return (
              <div
                key={task.id}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                  overdue
                    ? "bg-rose-500/[0.06] border-rose-500/35"
                    : "bg-[#0D1326] border-white/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    aria-label="Toggle completion"
                    className="mt-0.5 text-violet-400 hover:text-emerald-400 transition"
                  >
                    {task.status === "Completed" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        task.status === "Completed"
                          ? "line-through text-slate-500"
                          : "text-white"
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.description && (
                      <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-400">
                      <span className={`inline-flex items-center gap-1 ${overdue ? "text-rose-300 font-semibold" : ""}`}>
                        <Calendar className="h-3 w-3" /> {task.dueDate} {overdue ? "· OVERDUE" : ""}
                      </span>
                      {lead && (
                        <button
                          onClick={() => {
                            setSelectedLeadId(lead.id);
                            setActiveSection("leads");
                          }}
                          className="text-violet-300 hover:underline"
                        >
                          Lead: {lead.fullName} ({lead.company})
                        </button>
                      )}
                      {owner && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Owner: {owner.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span
                    className={`text-[10px] px-2.5 py-1 rounded-lg font-semibold ${
                      task.priority === "High"
                        ? "bg-rose-500/20 text-rose-300"
                        : task.priority === "Medium"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-blue-500/20 text-blue-300"
                    }`}
                  >
                    {task.priority}
                  </span>
                  <button
                    onClick={() => {
                      deleteTask(task.id);
                      showToast("Task deleted", "info");
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#0E1426] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Schedule Follow-up Task</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Linked Lead</label>
                <select
                  required
                  value={form.leadId}
                  onChange={(e) => setForm({ ...form, leadId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.fullName} — {l.company}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Task Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Send proposal follow-up email"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Assignee</label>
                  <select
                    value={form.assignedTo}
                    onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
                  >
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 text-xs font-semibold text-white"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
