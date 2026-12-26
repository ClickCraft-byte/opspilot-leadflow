"use client";

import React, { useState } from "react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { DashboardView } from "@/components/DashboardView";
import { LeadsCRMView } from "@/components/LeadsCRMView";
import { PipelineView } from "@/components/PipelineView";
import { AutomationStudioView } from "@/components/AutomationStudioView";
import { LeadGenView } from "@/components/LeadGenView";
import { FollowUpsView } from "@/components/FollowUpsView";
import { AnalyticsView } from "@/components/AnalyticsView";
import { ArchitectureView } from "@/components/ArchitectureView";
import { ActivityLogsView } from "@/components/ActivityLogsView";
import { TeamView } from "@/components/TeamView";
import { SettingsView } from "@/components/SettingsView";

export default function HomePage() {
  const { activeSection, setActiveSection, toast } = useLeadFlow();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openAddLeadSignal, setOpenAddLeadSignal] = useState(false);

  const handleQuickAddLead = () => {
    setActiveSection("leads");
    setOpenAddLeadSignal(true);
  };

  return (
    <div className="min-h-screen flex bg-[#060814] text-slate-100">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickAddLead={handleQuickAddLead}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {activeSection === "dashboard" && <DashboardView />}
          {activeSection === "leads" && (
            <LeadsCRMView
              openAddModalSignal={openAddLeadSignal}
              onClearAddModalSignal={() => setOpenAddLeadSignal(false)}
            />
          )}
          {activeSection === "pipeline" && <PipelineView />}
          {activeSection === "automation" && <AutomationStudioView />}
          {activeSection === "lead-gen" && <LeadGenView />}
          {activeSection === "followups" && <FollowUpsView />}
          {activeSection === "analytics" && <AnalyticsView />}
          {activeSection === "architecture" && <ArchitectureView />}
          {activeSection === "logs" && <ActivityLogsView />}
          {activeSection === "team" && <TeamView />}
          {activeSection === "settings" && <SettingsView />}
        </main>
      </div>

      {/* Global Toast Feedback */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border text-xs font-semibold shadow-2xl backdrop-blur-md transition ${
            toast.type === "error"
              ? "bg-rose-950/90 border-rose-500/50 text-rose-200"
              : toast.type === "info"
              ? "bg-blue-950/90 border-blue-500/50 text-blue-200"
              : "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
