"use client";

import React, { useState } from "react";
import { Bell, Menu, Plus, Search, CheckCheck, Shield } from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { formatRelativeTime } from "@/lib/format";

export function TopBar({
  onOpenMobileMenu,
  onQuickAddLead,
}: {
  onOpenMobileMenu: () => void;
  onQuickAddLead: () => void;
}) {
  const {
    globalSearch,
    setGlobalSearch,
    setActiveSection,
    notifications,
    markAllNotificationsRead,
    activeRole,
  } = useLeadFlow();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && globalSearch.trim()) {
      setActiveSection("leads");
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#090D1A]/85 backdrop-blur-xl border-b border-white/10 px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search leads, company, email, or phone... (Press Enter)"
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500/60 focus:bg-white/[0.06] transition"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          onClick={onQuickAddLead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white text-xs sm:text-sm font-medium shadow-lg shadow-violet-600/20 transition"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Lead</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            className="relative p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08] transition"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0E1426] border border-white/15 shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Notifications</span>
                  <button
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No notifications yet.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 text-xs ${n.read ? "opacity-65" : "bg-violet-500/[0.04]"}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">{n.title}</span>
                          <span className="text-[10px] text-slate-500">
                            {formatRelativeTime(n.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-400 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Active Role Pill */}
        <button
          onClick={() => setActiveSection("settings")}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] transition"
        >
          <div className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-[10px] font-bold text-white flex items-center justify-center">
            AP
          </div>
          <div className="text-left">
            <div className="text-xs font-medium text-white leading-none">Aarav Patel</div>
            <div className="text-[10px] text-violet-300 flex items-center gap-1 mt-0.5">
              <Shield className="h-2.5 w-2.5" /> {activeRole}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}
