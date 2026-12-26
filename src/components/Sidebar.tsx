"use client";

import React from "react";
import {
  LayoutDashboard,
  Users,
  Sparkles,
  Workflow,
  Kanban,
  CalendarClock,
  BarChart3,
  Network,
  ScrollText,
  UserCog,
  Settings,
  TrendingUp,
  X,
} from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { NavSection } from "@/types";
import { isOverdue } from "@/lib/format";

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "leads", label: "Leads / CRM", icon: Users },
  { id: "pipeline", label: "Sales Pipeline", icon: Kanban },
  { id: "automation", label: "Automation Studio", icon: Workflow },
  { id: "lead-gen", label: "Lead Generation", icon: Sparkles },
  { id: "followups", label: "Follow-ups", icon: CalendarClock },
  { id: "analytics", label: "Analytics & Reports", icon: BarChart3 },
  { id: "architecture", label: "System Diagrams", icon: Network },
  { id: "logs", label: "Activity Logs", icon: ScrollText },
  { id: "team", label: "Team Management", icon: UserCog },
  { id: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const { activeSection, setActiveSection, leads, tasks } = useLeadFlow();
  const pendingFollowUps = tasks.filter((t) => t.status === "Pending").length;
  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;

  const handleNav = (id: NavSection) => {
    setActiveSection(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col bg-[#090D1A] border-r border-white/10 w-64 select-none">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <button
          onClick={() => handleNav("dashboard")}
          className="flex items-center gap-3 text-left group"
        >
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">
              OpsPilot <span className="text-violet-400">LeadFlow</span>
            </div>
            <div className="text-[10px] text-slate-400">Turn every enquiry into opportunity</div>
          </div>
        </button>
        <button
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-gradient-to-r from-violet-600/90 to-blue-600/80 text-white shadow-md shadow-violet-600/20"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.id === "leads" && (
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-md ${
                    isActive ? "bg-white/20 text-white" : "bg-white/5 text-slate-400"
                  }`}
                >
                  {leads.length}
                </span>
              )}
              {item.id === "followups" && pendingFollowUps > 0 && (
                <span
                  className={`text-[11px] px-1.5 py-0.5 rounded-md font-semibold ${
                    overdueCount > 0
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : isActive
                      ? "bg-white/20 text-white"
                      : "bg-violet-500/15 text-violet-300"
                  }`}
                >
                  {pendingFollowUps}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer status */}
      <div className="p-4 border-t border-white/10">
        <div className="rounded-xl bg-gradient-to-br from-violet-500/10 via-blue-500/10 to-transparent border border-violet-500/20 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Local Persistence Active
          </div>
          <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
            Interactive SaaS prototype. All changes save to browser storage.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
