"use client";

import React, { useState } from "react";
import { UserPlus, Shield, X } from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { UserRole } from "@/types";
import { formatCurrency } from "@/lib/format";

export function TeamView() {
  const { team, leads, tasks, currency, addTeamMember, navigateWithLeadFilter } = useLeadFlow();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("Sales Agent");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const initials = name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    addTeamMember({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      avatarInitials: initials || "TM",
      avatarColor: "from-indigo-500 to-blue-600",
      maxCapacity: 10,
      specialties: ["SaaS & Technology"],
    });
    setName("");
    setEmail("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Team Management</h1>
          <p className="text-sm text-slate-400">
            Live workload distribution, revenue attribution & RBAC role architecture (Sample
            Accounts).
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-xs font-semibold text-white"
        >
          <UserPlus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {team.map((member) => {
          const memberLeads = leads.filter((l) => l.assignedTo === member.id);
          const activeLeads = memberLeads.filter((l) => l.stage !== "Won" && l.stage !== "Lost");
          const wonLeads = memberLeads.filter((l) => l.stage === "Won");
          const openTasks = tasks.filter(
            (t) => t.assignedTo === member.id && t.status === "Pending"
          ).length;
          const loadPct = Math.min(100, Math.round((activeLeads.length / member.maxCapacity) * 100));
          const revenueWon = wonLeads.reduce((s, l) => s + l.budget, 0);

          return (
            <div
              key={member.id}
              className="rounded-2xl bg-[#0D1326] border border-white/10 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-11 w-11 rounded-xl bg-gradient-to-br ${member.avatarColor} text-sm font-bold text-white flex items-center justify-center`}
                  >
                    {member.avatarInitials}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{member.name}</div>
                    <div className="text-xs text-slate-400">{member.email}</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/30 font-semibold">
                  <Shield className="h-3 w-3" /> {member.role}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-400">Active Workload Capacity</span>
                  <span className="text-white font-semibold">
                    {activeLeads.length} / {member.maxCapacity} ({loadPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      loadPct > 80 ? "bg-rose-500" : "bg-gradient-to-r from-violet-500 to-blue-500"
                    }`}
                    style={{ width: `${loadPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="text-[10px] text-slate-400">Total Leads</div>
                  <div className="font-bold text-white mt-0.5">{memberLeads.length}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="text-[10px] text-slate-400">Open Tasks</div>
                  <div className="font-bold text-amber-300 mt-0.5">{openTasks}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="text-[10px] text-slate-400">Won Revenue</div>
                  <div className="font-bold text-emerald-400 mt-0.5">
                    {formatCurrency(revenueWon, currency)}
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigateWithLeadFilter({ owner: member.id })}
                className="w-full py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-violet-300 transition"
              >
                View Assigned Leads ({memberLeads.length})
              </button>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0E1426] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Add Team Member</h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
              />
              <input
                required
                type="email"
                placeholder="Work Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
              >
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Sales Agent">Sales Agent</option>
              </select>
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
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
