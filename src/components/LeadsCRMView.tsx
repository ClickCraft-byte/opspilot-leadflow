"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Download,
  Search,
  Trash2,
  Edit3,
  Eye,
  X,
  CheckSquare,
  Flame,
  ThermometerSun,
  Snowflake,
  MessageSquarePlus,
  Building2,
  Mail,
  Phone,
  Globe,
  AlertTriangle,
} from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import {
  BuyingIntent,
  EngagementLevel,
  INDUSTRIES,
  LEAD_SOURCES,
  Lead,
  LeadSource,
  PIPELINE_STAGES,
  PipelineStage,
  PurchaseTimeline,
} from "@/types";
import { exportLeadsToCSV } from "@/lib/csv";
import { formatCurrency, formatExactCurrency, formatShortDate } from "@/lib/format";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  website: "",
  jobTitle: "",
  source: "Website Form" as LeadSource,
  industry: "SaaS & Technology",
  budget: "150000",
  requirements: "",
  buyingIntent: "Medium" as BuyingIntent,
  purchaseTimeline: "1-3 Months" as PurchaseTimeline,
  engagement: "Medium" as EngagementLevel,
  assignedTo: "tm-1",
  stage: "New" as PipelineStage,
};

export function LeadsCRMView({
  openAddModalSignal,
  onClearAddModalSignal,
}: {
  openAddModalSignal: boolean;
  onClearAddModalSignal: () => void;
}) {
  const {
    leads,
    team,
    tasks,
    currency,
    globalSearch,
    leadFilterPreset,
    setLeadFilterPreset,
    selectedLeadId,
    setSelectedLeadId,
    addLead,
    updateLead,
    deleteLead,
    bulkUpdateLeads,
    bulkDeleteLeads,
    addLeadNote,
    showToast,
  } = useLeadFlow();

  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("ALL");
  const [sourceFilter, setSourceFilter] = useState<string>("ALL");
  const [tempFilter, setTempFilter] = useState<string>("ALL");
  const [ownerFilter, setOwnerFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"date" | "budget" | "score">("date");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<{ ids: string[]; label: string } | null>(null);
  const [noteInput, setNoteInput] = useState("");

  useEffect(() => {
    if (openAddModalSignal) {
      openCreateModal();
      onClearAddModalSignal();
    }
  }, [openAddModalSignal, onClearAddModalSignal]);

  useEffect(() => {
    if (leadFilterPreset.stage) setStageFilter(leadFilterPreset.stage);
    if (leadFilterPreset.temperature) setTempFilter(leadFilterPreset.temperature);
    if (leadFilterPreset.source) setSourceFilter(leadFilterPreset.source);
    if (leadFilterPreset.owner) setOwnerFilter(leadFilterPreset.owner);
    if (Object.keys(leadFilterPreset).length > 0) {
      setLeadFilterPreset({});
    }
  }, [leadFilterPreset, setLeadFilterPreset]);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filteredLeads = useMemo(() => {
    return leads
      .filter((l) => {
        if (stageFilter !== "ALL" && l.stage !== stageFilter) return false;
        if (sourceFilter !== "ALL" && l.source !== sourceFilter) return false;
        if (tempFilter !== "ALL" && l.temperature !== tempFilter) return false;
        if (ownerFilter !== "ALL" && l.assignedTo !== ownerFilter) return false;
        if (effectiveSearch) {
          const hay = `${l.id} ${l.fullName} ${l.email} ${l.phone} ${l.company} ${l.industry}`.toLowerCase();
          if (!hay.includes(effectiveSearch)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "budget") return b.budget - a.budget;
        if (sortBy === "score") return b.score - a.score;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [leads, stageFilter, sourceFilter, tempFilter, ownerFilter, effectiveSearch, sortBy]);

  const activeLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || null,
    [leads, selectedLeadId]
  );

  const openCreateModal = () => {
    setEditingLead(null);
    setForm({ ...EMPTY_FORM, assignedTo: team[0]?.id || "tm-1" });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setForm({
      fullName: lead.fullName,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      website: lead.website,
      jobTitle: lead.jobTitle,
      source: lead.source,
      industry: lead.industry,
      budget: String(lead.budget),
      requirements: lead.requirements,
      buyingIntent: lead.buyingIntent,
      purchaseTimeline: lead.purchaseTimeline,
      engagement: lead.engagement,
      assignedTo: lead.assignedTo,
      stage: lead.stage,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveLead = (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.fullName.trim().length < 2) {
      setFormError("Please enter a valid full name (at least 2 characters).");
      return;
    }
    if (!emailRegex.test(form.email.trim())) {
      setFormError("Please enter a valid email address.");
      return;
    }
    const budgetNum = Number(form.budget);
    if (Number.isNaN(budgetNum) || budgetNum <= 0) {
      setFormError("Estimated budget must be a positive number.");
      return;
    }

    // Duplicate email guard on create
    if (!editingLead) {
      const dup = leads.find((l) => l.email.toLowerCase() === form.email.trim().toLowerCase());
      if (dup) {
        setFormError(`A lead with email ${form.email} already exists (${dup.id}).`);
        return;
      }
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim() || "+91 98000 00000",
      company: form.company.trim() || "Independent",
      website: form.website.trim(),
      jobTitle: form.jobTitle.trim() || "Decision Maker",
      source: form.source,
      industry: form.industry,
      budget: budgetNum,
      requirements: form.requirements.trim(),
      buyingIntent: form.buyingIntent,
      purchaseTimeline: form.purchaseTimeline,
      engagement: form.engagement,
      assignedTo: form.assignedTo,
      stage: form.stage,
      lastContactedAt: editingLead?.lastContactedAt || null,
      nextFollowUpAt: editingLead?.nextFollowUpAt || null,
    };

    if (editingLead) {
      updateLead(editingLead.id, payload);
      showToast(`Updated ${payload.fullName} & recalculated score`, "success");
    } else {
      addLead(payload);
      showToast(`Created lead ${payload.fullName}`, "success");
    }
    setModalOpen(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredLeads.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredLeads.map((l) => l.id));
    }
  };

  const getOwnerName = (id: string) => team.find((m) => m.id === id)?.name || "Unassigned";

  const renderTempBadge = (temp: Lead["temperature"], score: number) => {
    if (temp === "HOT") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
          <Flame className="h-3 w-3" /> {score} HOT
        </span>
      );
    }
    if (temp === "WARM") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <ThermometerSun className="h-3 w-3" /> {score} WARM
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
        <Snowflake className="h-3 w-3" /> {score} COLD
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Leads / CRM</h1>
          <p className="text-sm text-slate-400">
            Complete CRUD lead database with automatic 5-factor scoring and bulk operations.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              exportLeadsToCSV(filteredLeads);
              showToast(`Exported ${filteredLeads.length} leads to CSV`, "info");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] text-xs sm:text-sm text-slate-200 transition"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition"
          >
            <Plus className="h-4 w-4" /> New Lead
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name, company, email..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
        >
          <option value="ALL">All Stages</option>
          {PIPELINE_STAGES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={tempFilter}
          onChange={(e) => setTempFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
        >
          <option value="ALL">All Scores</option>
          <option value="HOT">HOT (80–100)</option>
          <option value="WARM">WARM (50–79)</option>
          <option value="COLD">COLD (0–49)</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
        >
          <option value="ALL">All Sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
        >
          <option value="ALL">All Owners</option>
          {team.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "date" | "budget" | "score")}
          className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
        >
          <option value="date">Sort: Newest</option>
          <option value="score">Sort: Highest Score</option>
          <option value="budget">Sort: Highest Budget</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="rounded-xl bg-violet-600/20 border border-violet-500/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
            <CheckSquare className="h-4 w-4" /> {selectedIds.length} leads selected
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  bulkUpdateLeads(selectedIds, { stage: e.target.value as PipelineStage });
                  setSelectedIds([]);
                }
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B0F1F] border border-white/15 text-xs text-white"
            >
              <option value="" disabled>Bulk Move Stage...</option>
              {PIPELINE_STAGES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  bulkUpdateLeads(selectedIds, { assignedTo: e.target.value });
                  setSelectedIds([]);
                }
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B0F1F] border border-white/15 text-xs text-white"
            >
              <option value="" disabled>Bulk Assign Owner...</option>
              {team.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>

            <button
              onClick={() =>
                setConfirmDelete({
                  ids: selectedIds,
                  label: `${selectedIds.length} selected leads`,
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-medium text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl bg-[#0D1326] border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400 bg-white/[0.02]">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={filteredLeads.length > 0 && selectedIds.length === filteredLeads.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all leads"
                    className="rounded border-white/20 bg-transparent accent-violet-500"
                  />
                </th>
                <th className="py-3 px-4">Lead / Company</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center text-slate-400">
                    No leads match your current filters. Try clearing filters or adding a new lead.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-white/[0.03] transition group"
                  >
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleSelect(lead.id)}
                        aria-label={`Select ${lead.fullName}`}
                        className="rounded border-white/20 bg-transparent accent-violet-500"
                      />
                    </td>
                    <td
                      className="py-3 px-4 cursor-pointer"
                      onClick={() => setSelectedLeadId(lead.id)}
                    >
                      <div className="font-semibold text-white group-hover:text-violet-300 transition">
                        {lead.fullName}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {lead.company} · {lead.email}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                          lead.stage === "Won"
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            : lead.stage === "Lost"
                            ? "bg-slate-500/15 text-slate-400 border-slate-500/30"
                            : "bg-violet-500/15 text-violet-200 border-violet-500/30"
                        }`}
                      >
                        {lead.stage}
                      </span>
                    </td>
                    <td className="py-3 px-4">{renderTempBadge(lead.temperature, lead.score)}</td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {formatCurrency(lead.budget, currency)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{lead.source}</td>
                    <td className="py-3 px-4 text-slate-300">{getOwnerName(lead.assignedTo)}</td>
                    <td className="py-3 px-4 text-slate-400">{formatShortDate(lead.createdAt)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedLeadId(lead.id)}
                          title="View Details"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => openEditModal(lead)}
                          title="Edit Lead"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-violet-300 hover:bg-violet-500/10"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            setConfirmDelete({ ids: [lead.id], label: lead.fullName })
                          }
                          title="Delete Lead"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Lead Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0E1426] border border-white/15 shadow-2xl">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingLead ? `Edit Lead · ${editingLead.id}` : "Add New Lead"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveLead} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Full Name *</label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98100 00000"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Company *</label>
                  <input
                    required
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Website</label>
                  <input
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="company.io"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Job Title</label>
                  <input
                    value={form.jobTitle}
                    onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                    placeholder="VP Sales / Founder"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Estimated Budget (INR) *</label>
                  <input
                    required
                    type="number"
                    min={1000}
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Industry</label>
                  <select
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Lead Source</label>
                  <select
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    {LEAD_SOURCES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Buying Intent (25 pts)</label>
                  <select
                    value={form.buyingIntent}
                    onChange={(e) =>
                      setForm({ ...form, buyingIntent: e.target.value as BuyingIntent })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Purchase Timeline (20 pts)</label>
                  <select
                    value={form.purchaseTimeline}
                    onChange={(e) =>
                      setForm({ ...form, purchaseTimeline: e.target.value as PurchaseTimeline })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    <option value="Immediate (< 30 days)">Immediate (&lt; 30 days)</option>
                    <option value="1-3 Months">1-3 Months</option>
                    <option value="3-6 Months">3-6 Months</option>
                    <option value="6+ Months">6+ Months</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Engagement Level (15 pts)</label>
                  <select
                    value={form.engagement}
                    onChange={(e) =>
                      setForm({ ...form, engagement: e.target.value as EngagementLevel })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Assigned Team Member</label>
                  <select
                    value={form.assignedTo}
                    onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Pipeline Stage</label>
                  <select
                    value={form.stage}
                    onChange={(e) => setForm({ ...form, stage: e.target.value as PipelineStage })}
                    className="w-full px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-sm text-white"
                  >
                    {PIPELINE_STAGES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Requirements / Context</label>
                <textarea
                  rows={3}
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  placeholder="Describe prospect pain points, seat count, or goals..."
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-medium text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-xs font-semibold text-white shadow-lg shadow-violet-600/25"
                >
                  {editingLead ? "Save & Recalculate Score" : "Create Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lead Detail Drawer */}
      {activeLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-[#0B1022] border-l border-white/15 h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-violet-400">{activeLead.id}</span>
                  {renderTempBadge(activeLead.temperature, activeLead.score)}
                </div>
                <h2 className="text-xl font-bold text-white mt-1">{activeLead.fullName}</h2>
                <p className="text-xs text-slate-400">
                  {activeLead.jobTitle} at {activeLead.company}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEditModal(activeLead)}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/10 text-xs text-white"
                >
                  Edit
                </button>
                <button
                  onClick={() => setSelectedLeadId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                <span className="truncate text-slate-200">{activeLead.email}</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                <span className="truncate text-slate-200">{activeLead.phone}</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                <span className="truncate text-slate-200">{activeLead.industry}</span>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-violet-400 shrink-0" />
                <span className="truncate text-slate-200">{activeLead.website || "—"}</span>
              </div>
            </div>

            {/* Deal Snapshot */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-slate-400 text-[10px]">Deal Value</div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {formatExactCurrency(activeLead.budget, currency)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-slate-400 text-[10px]">Pipeline Stage</div>
                <div className="text-sm font-bold text-violet-300 mt-0.5">{activeLead.stage}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-slate-400 text-[10px]">Assigned Owner</div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {getOwnerName(activeLead.assignedTo)}
                </div>
              </div>
            </div>

            {/* 5-Factor Scoring Breakdown */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Automatic Lead Scoring Breakdown</h3>
                <span className="text-sm font-bold text-violet-300">{activeLead.score} / 100</span>
              </div>
              {(
                [
                  ["Budget Fit", activeLead.scoreBreakdown.budget],
                  ["Buying Intent", activeLead.scoreBreakdown.intent],
                  ["Purchase Timeline", activeLead.scoreBreakdown.timeline],
                  ["Company Fit", activeLead.scoreBreakdown.companyFit],
                  ["Engagement", activeLead.scoreBreakdown.engagement],
                ] as const
              ).map(([label, item]) => (
                <div key={label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium">{label}</span>
                    <span className="text-slate-300 font-mono">
                      {item.score} / {item.max}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                      style={{ width: `${(item.score / item.max) * 100}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400">{item.reason}</div>
                </div>
              ))}
            </div>

            {/* Requirements */}
            {activeLead.requirements && (
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4">
                <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Requirements
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {activeLead.requirements}
                </p>
              </div>
            )}

            {/* Notes */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">Notes & Activity</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteInput.trim()) return;
                  addLeadNote(activeLead.id, noteInput.trim());
                  setNoteInput("");
                  showToast("Note added to lead", "success");
                }}
                className="flex gap-2"
              >
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Log a call note or update..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-1"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" /> Add
                </button>
              </form>

              <div className="space-y-2">
                {activeLead.notes.map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium text-violet-300">{n.author}</span>
                      <span>{formatShortDate(n.createdAt)}</span>
                    </div>
                    <p className="text-slate-200 mt-1">{n.content}</p>
                  </div>
                ))}
              </div>

              {/* Linked Tasks */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Linked Follow-up Tasks (
                  {tasks.filter((t) => t.leadId === activeLead.id).length})
                </h4>
                <div className="space-y-2">
                  {tasks
                    .filter((t) => t.leadId === activeLead.id)
                    .map((t) => (
                      <div
                        key={t.id}
                        className="p-2.5 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between text-xs"
                      >
                        <span className={t.status === "Completed" ? "line-through text-slate-500" : "text-slate-200"}>
                          {t.title}
                        </span>
                        <span className="text-[11px] text-slate-400">{t.dueDate}</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Stage Transitions */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Pipeline Stage History
                </h4>
                <div className="space-y-1.5">
                  {activeLead.transitions.map((tr) => (
                    <div
                      key={tr.id}
                      className="text-[11px] text-slate-400 flex items-center justify-between"
                    >
                      <span>
                        {tr.fromStage ? `${tr.fromStage} → ` : "Created → "}
                        <strong className="text-white">{tr.toStage}</strong> ({tr.changedBy})
                      </span>
                      <span>{formatShortDate(tr.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0E1426] border border-rose-500/30 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-base font-bold text-white">Confirm Deletion</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to delete <strong>{confirmDelete.label}</strong>? All linked
              follow-up tasks will also be safely removed. This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.06] text-xs text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (confirmDelete.ids.length === 1) {
                    deleteLead(confirmDelete.ids[0]);
                  } else {
                    bulkDeleteLeads(confirmDelete.ids);
                    setSelectedIds([]);
                  }
                  setConfirmDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
