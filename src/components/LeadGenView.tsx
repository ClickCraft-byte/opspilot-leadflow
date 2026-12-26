"use client";

import React, { useState } from "react";
import { Globe, Upload, CheckCircle2, AlertTriangle, Send, FileSpreadsheet } from "lucide-react";
import { useLeadFlow } from "@/context/LeadFlowContext";
import { CSVImportRowResult, validateCSVLeads } from "@/lib/csv";
import { INDUSTRIES, BuyingIntent, PurchaseTimeline } from "@/types";

const SAMPLE_CSV = `Full Name,Email,Phone,Company,Website,Job Title,Industry,Budget,Requirements,Buying Intent
Aakash Tiwari,aakash@cloudscale.in,+91 98104 33219,CloudScale Labs,cloudscale.in,Founder,SaaS & Technology,420000,Need automated lead scoring and Kanban pipeline,High
Shreya Ghosh,shreya@pixelcraft.co,+91 98310 22901,PixelCraft Media,pixelcraft.co,Director,Marketing Agency,180000,Centralized agency lead management,Medium
Rahul Sharma,rahul.sharma@veloxai.in,+91 98102 44120,Velox AI Labs,veloxai.in,Head of Growth,SaaS & Technology,500000,Duplicate test row,High
Invalid User,not-an-email,+91 90000 00000,Broken Corp,,Manager,Consulting,0,Invalid row test,Low`;

export function LeadGenView() {
  const { leads, team, addLead, showToast } = useLeadFlow();

  // Website Enquiry Demo Form
  const [webForm, setWebForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    company: "",
    website: "",
    industry: "SaaS & Technology",
    budget: "250000",
    buyingIntent: "High" as BuyingIntent,
    purchaseTimeline: "Immediate (< 30 days)" as PurchaseTimeline,
    requirements: "",
  });
  const [webError, setWebError] = useState<string | null>(null);

  // CSV Import
  const [csvText, setCsvText] = useState("");
  const [csvResults, setCsvResults] = useState<CSVImportRowResult[] | null>(null);
  const [importSummary, setImportSummary] = useState<string | null>(null);

  const handleWebsiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWebError(null);
    if (!webForm.fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(webForm.email.trim())) {
      setWebError("Please provide a valid name and work email.");
      return;
    }
    const duplicate = leads.find(
      (l) => l.email.toLowerCase() === webForm.email.trim().toLowerCase()
    );
    if (duplicate) {
      setWebError(`Duplicate enquiry blocked: ${webForm.email} already exists (${duplicate.id}).`);
      return;
    }
    const created = addLead(
      {
        fullName: webForm.fullName.trim(),
        email: webForm.email.trim().toLowerCase(),
        phone: webForm.phone.trim() || "+91 98000 00000",
        company: webForm.company.trim() || "Website Visitor",
        website: webForm.website.trim(),
        jobTitle: "Inbound Prospect",
        source: "Website Form",
        industry: webForm.industry,
        budget: Number(webForm.budget) || 100000,
        requirements: webForm.requirements.trim() || "Submitted via Website Enquiry Form",
        buyingIntent: webForm.buyingIntent,
        purchaseTimeline: webForm.purchaseTimeline,
        engagement: "High",
        assignedTo: team[0]?.id || "tm-1",
        stage: "New",
        lastContactedAt: null,
        nextFollowUpAt: null,
      },
      "Website Enquiry Form"
    );
    showToast(`Captured ${created.fullName} (Score: ${created.score} ${created.temperature})`, "success");
    setWebForm({
      fullName: "",
      email: "",
      phone: "",
      company: "",
      website: "",
      industry: "SaaS & Technology",
      budget: "250000",
      buyingIntent: "High",
      purchaseTimeline: "Immediate (< 30 days)",
      requirements: "",
    });
  };

  const handleValidateCSV = (raw: string) => {
    setCsvText(raw);
    setImportSummary(null);
    if (!raw.trim()) {
      setCsvResults(null);
      return;
    }
    setCsvResults(validateCSVLeads(raw, leads));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => handleValidateCSV(String(reader.result || ""));
    reader.readAsText(file);
  };

  const handleCommitCSV = () => {
    if (!csvResults) return;
    const validRows = csvResults.filter((r) => r.valid && r.data);
    validRows.forEach((r, idx) => {
      const d = r.data!;
      addLead(
        {
          ...d,
          assignedTo: team[idx % team.length]?.id || "tm-1",
          stage: "New",
          lastContactedAt: null,
          nextFollowUpAt: null,
        },
        "CSV Importer"
      );
    });
    const skipped = csvResults.length - validRows.length;
    setImportSummary(
      `Imported ${validRows.length} valid leads. Skipped ${skipped} invalid or duplicate rows.`
    );
    setCsvResults(null);
    setCsvText("");
    showToast(`Imported ${validRows.length} leads from CSV`, "success");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Lead Generation</h1>
        <p className="text-sm text-slate-400">
          Capture inbound leads via Website Enquiry Form or validated CSV Import with automatic
          duplicate detection.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Demo Website Enquiry Form */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-500/15 text-violet-300">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Demo Website Enquiry Form</h2>
              <p className="text-xs text-slate-400">
                Submissions create live records in your CRM, score automatically & update Dashboard.
              </p>
            </div>
          </div>

          {webError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {webError}
            </div>
          )}

          <form onSubmit={handleWebsiteSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                placeholder="Full Name *"
                value={webForm.fullName}
                onChange={(e) => setWebForm({ ...webForm, fullName: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
              />
              <input
                required
                type="email"
                placeholder="Work Email *"
                value={webForm.email}
                onChange={(e) => setWebForm({ ...webForm, email: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
              />
              <input
                placeholder="Phone (+91...)"
                value={webForm.phone}
                onChange={(e) => setWebForm({ ...webForm, phone: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
              />
              <input
                required
                placeholder="Company Name *"
                value={webForm.company}
                onChange={(e) => setWebForm({ ...webForm, company: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
              />
              <select
                value={webForm.industry}
                onChange={(e) => setWebForm({ ...webForm, industry: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#111830] border border-white/10 text-xs text-white"
              >
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
              <input
                type="number"
                min={1000}
                placeholder="Estimated Budget (INR)"
                value={webForm.budget}
                onChange={(e) => setWebForm({ ...webForm, budget: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <textarea
              rows={3}
              placeholder="Tell us about your project requirements..."
              value={webForm.requirements}
              onChange={(e) => setWebForm({ ...webForm, requirements: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 shadow-lg shadow-violet-600/20"
            >
              <Send className="h-3.5 w-3.5" /> Submit Website Enquiry
            </button>
          </form>
        </div>

        {/* CSV Import with Validation & Duplicate Detection */}
        <div className="rounded-2xl bg-[#0D1326] border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-300">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">CSV Lead Import</h2>
                <p className="text-xs text-slate-400">
                  Schema validation + real-time duplicate email detection before import.
                </p>
              </div>
            </div>
            <button
              onClick={() => handleValidateCSV(SAMPLE_CSV)}
              className="text-xs px-3 py-1.5 rounded-lg bg-violet-500/15 text-violet-300 hover:bg-violet-500/25 border border-violet-500/30"
            >
              Load Sample CSV
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs text-slate-200 cursor-pointer">
              <Upload className="h-3.5 w-3.5" /> Upload .CSV File
              <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
            </label>
            <span className="text-[11px] text-slate-500">or paste CSV rows below</span>
          </div>

          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => handleValidateCSV(e.target.value)}
            placeholder="Full Name,Email,Phone,Company,Website,Job Title,Industry,Budget,Requirements,Buying Intent"
            className="w-full px-3 py-2 rounded-xl bg-[#070B16] border border-white/10 font-mono text-[11px] text-slate-200 focus:outline-none focus:border-violet-500"
          />

          {importSummary && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {importSummary}
            </div>
          )}

          {csvResults && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-300 font-semibold">
                  Valid: {csvResults.filter((r) => r.valid).length}
                </span>
                <span className="text-amber-300 font-semibold">
                  Duplicates: {csvResults.filter((r) => r.isDuplicate).length}
                </span>
                <span className="text-rose-300 font-semibold">
                  Invalid: {csvResults.filter((r) => !r.valid && !r.isDuplicate).length}
                </span>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {csvResults.map((r) => (
                  <div
                    key={r.rowNumber}
                    className={`px-3 py-2 rounded-lg text-[11px] flex items-center justify-between ${
                      r.valid
                        ? "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20"
                        : r.isDuplicate
                        ? "bg-amber-500/10 text-amber-200 border border-amber-500/20"
                        : "bg-rose-500/10 text-rose-200 border border-rose-500/20"
                    }`}
                  >
                    <span>
                      Row {r.rowNumber}: {r.valid ? `${r.data?.fullName} (${r.data?.company})` : r.error}
                    </span>
                    <span className="font-semibold">
                      {r.valid ? "READY" : r.isDuplicate ? "DUPLICATE" : "REJECTED"}
                    </span>
                  </div>
                ))}
              </div>

              <button
                disabled={csvResults.filter((r) => r.valid).length === 0}
                onClick={handleCommitCSV}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-semibold text-white transition"
              >
                Import {csvResults.filter((r) => r.valid).length} Valid Leads into CRM
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
