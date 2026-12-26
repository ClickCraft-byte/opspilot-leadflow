import {
  BuyingIntent,
  EngagementLevel,
  Lead,
  LeadSource,
  PurchaseTimeline,
} from "@/types";

export interface CSVImportRowResult {
  rowNumber: number;
  valid: boolean;
  isDuplicate: boolean;
  error?: string;
  data?: {
    fullName: string;
    email: string;
    phone: string;
    company: string;
    website: string;
    jobTitle: string;
    source: LeadSource;
    industry: string;
    budget: number;
    requirements: string;
    buyingIntent: BuyingIntent;
    purchaseTimeline: PurchaseTimeline;
    engagement: EngagementLevel;
  };
}

export function parseCSVText(text: string): string[][] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.map((line) => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  });
}

export function validateCSVLeads(
  csvText: string,
  existingLeads: Lead[]
): CSVImportRowResult[] {
  const rows = parseCSVText(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const idx = (names: string[]) =>
    headers.findIndex((h) => names.some((n) => h.includes(n)));

  const nameIdx = idx(["fullname", "name"]);
  const emailIdx = idx(["email"]);
  const phoneIdx = idx(["phone", "mobile"]);
  const companyIdx = idx(["company", "org"]);
  const websiteIdx = idx(["website", "domain", "url"]);
  const titleIdx = idx(["title", "role"]);
  const industryIdx = idx(["industry", "sector"]);
  const budgetIdx = idx(["budget", "value", "deal"]);
  const reqIdx = idx(["requirement", "notes", "need"]);
  const intentIdx = idx(["intent"]);

  const existingEmails = new Set(existingLeads.map((l) => l.email.toLowerCase()));
  const seenEmails = new Set<string>();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return rows.slice(1).map((cols, i) => {
    const rowNumber = i + 2;
    const fullName = nameIdx >= 0 ? cols[nameIdx] || "" : "";
    const email = (emailIdx >= 0 ? cols[emailIdx] || "" : "").toLowerCase();
    const phone = phoneIdx >= 0 ? cols[phoneIdx] || "" : "";
    const company = companyIdx >= 0 ? cols[companyIdx] || "" : "";
    const website = websiteIdx >= 0 ? cols[websiteIdx] || "" : "";
    const jobTitle = titleIdx >= 0 ? cols[titleIdx] || "Decision Maker" : "Decision Maker";
    const industry = industryIdx >= 0 ? cols[industryIdx] || "SaaS & Technology" : "SaaS & Technology";
    const rawBudget = budgetIdx >= 0 ? cols[budgetIdx] || "100000" : "100000";
    const budget = Number(rawBudget.replace(/[^0-9.]/g, "")) || 0;
    const requirements = reqIdx >= 0 ? cols[reqIdx] || "Imported via CSV" : "Imported via CSV";
    const rawIntent = (intentIdx >= 0 ? cols[intentIdx] || "Medium" : "Medium").toLowerCase();
    const buyingIntent: BuyingIntent =
      rawIntent.includes("high") ? "High" : rawIntent.includes("low") ? "Low" : "Medium";

    if (!fullName || fullName.length < 2) {
      return { rowNumber, valid: false, isDuplicate: false, error: "Missing or invalid Full Name" };
    }
    if (!email || !emailRegex.test(email)) {
      return { rowNumber, valid: false, isDuplicate: false, error: `Invalid email address: "${email}"` };
    }
    if (budget <= 0) {
      return { rowNumber, valid: false, isDuplicate: false, error: "Budget must be a positive number" };
    }
    if (existingEmails.has(email) || seenEmails.has(email)) {
      return {
        rowNumber,
        valid: false,
        isDuplicate: true,
        error: `Duplicate email detected (${email})`,
      };
    }

    seenEmails.add(email);
    return {
      rowNumber,
      valid: true,
      isDuplicate: false,
      data: {
        fullName,
        email,
        phone: phone || "+91 98000 00000",
        company: company || "Independent",
        website,
        jobTitle,
        source: "CSV Import",
        industry,
        budget,
        requirements,
        buyingIntent,
        purchaseTimeline: "1-3 Months",
        engagement: "Medium",
      },
    };
  });
}

export function exportLeadsToCSV(leads: Lead[], filename = "opspilot-leadflow-leads.csv"): void {
  const headers = [
    "Lead ID",
    "Full Name",
    "Email",
    "Phone",
    "Company",
    "Website",
    "Job Title",
    "Source",
    "Industry",
    "Budget (INR)",
    "Buying Intent",
    "Timeline",
    "Score",
    "Temperature",
    "Stage",
    "Assigned To",
    "Created Date",
  ];
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = leads.map((l) =>
    [
      l.id,
      l.fullName,
      l.email,
      l.phone,
      l.company,
      l.website,
      l.jobTitle,
      l.source,
      l.industry,
      l.budget,
      l.buyingIntent,
      l.purchaseTimeline,
      l.score,
      l.temperature,
      l.stage,
      l.assignedTo,
      l.createdAt,
    ]
      .map(escape)
      .join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
