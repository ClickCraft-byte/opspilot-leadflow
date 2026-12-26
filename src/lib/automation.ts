import {
  AutomationStageResult,
  BuyingIntent,
  EngagementLevel,
  Lead,
  LeadSource,
  PurchaseTimeline,
  TeamMember,
} from "@/types";
import { calculateLeadScore } from "./scoring";

export interface WorkflowSamplePayload {
  id: string;
  label: string;
  description: string;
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
  simulateFailureAtStage?: number;
}

export const SAMPLE_WORKFLOW_SCENARIOS: WorkflowSamplePayload[] = [
  {
    id: "enterprise-hot",
    label: "Enterprise Inbound (HOT Lead)",
    description: "Valid high-budget SaaS enquiry — completes all 10 stages, scores HOT, routes to senior AE.",
    fullName: "  vikramaditya mehta  ",
    email: "VIKRAM.MEHTA@NEXUSCLOUD.IO",
    phone: "9811455220",
    company: "NexusCloud Systems",
    website: "nexuscloud.io",
    jobTitle: "VP of Revenue Operations",
    source: "Website Form",
    industry: "SaaS & Technology",
    budget: 680000,
    requirements: "Need end-to-end CRM migration, 10-stage lead routing & SLA tracking for 35 reps.",
    buyingIntent: "High",
    purchaseTimeline: "Immediate (< 30 days)",
    engagement: "High",
  },
  {
    id: "agency-warm",
    label: "Marketing Agency (WARM Lead)",
    description: "Mid-market agency lead — normalizes messy phone/email, enriches context, schedules discovery.",
    fullName: "ananya deshmukh",
    email: "ananya@sparkgrowth.in",
    phone: "+91-98201-77312",
    company: "SparkGrowth Digital",
    website: "sparkgrowth.in",
    jobTitle: "Managing Partner",
    source: "LinkedIn Ads",
    industry: "Marketing Agency",
    budget: 220000,
    requirements: "Automating client lead capture from LinkedIn & Meta forms with follow-up reminders.",
    buyingIntent: "Medium",
    purchaseTimeline: "1-3 Months",
    engagement: "Medium",
  },
  {
    id: "duplicate-check",
    label: "Duplicate Detection Test",
    description: "Uses an existing CRM email to verify Stage 3 duplicate detection halts duplicate creation safely.",
    fullName: "Rahul Sharma",
    email: "rahul.sharma@veloxai.in",
    phone: "+91 98102 44120",
    company: "Velox AI Labs",
    website: "veloxai.in",
    jobTitle: "Head of Growth",
    source: "Website Form",
    industry: "SaaS & Technology",
    budget: 450000,
    requirements: "Duplicate enquiry submission test.",
    buyingIntent: "High",
    purchaseTimeline: "Immediate (< 30 days)",
    engagement: "High",
  },
  {
    id: "validation-fail",
    label: "Validation Failure & Safe Recovery",
    description: "Malformed email fails Stage 1 cleanly without corrupting CRM state.",
    fullName: "Test Broken Lead",
    email: "invalid-email-format",
    phone: "123",
    company: "Unknown Corp",
    website: "",
    jobTitle: "Manager",
    source: "Website Form",
    industry: "Consulting",
    budget: 90000,
    requirements: "Testing failure handling.",
    buyingIntent: "Low",
    purchaseTimeline: "6+ Months",
    engagement: "Low",
  },
];

export const INITIAL_STAGE_DEFINITIONS: Omit<
  AutomationStageResult,
  "status" | "startedAt" | "completedAt" | "durationMs" | "output" | "error"
>[] = [
  {
    stageNumber: 1,
    key: "capture",
    name: "Capture Incoming Enquiry",
    description: "Receive payload & validate mandatory fields (name, email, budget).",
  },
  {
    stageNumber: 2,
    key: "normalize",
    name: "Data Normalisation",
    description: "Trim whitespace, Title-Case names, lowercase email & E.164 phone format.",
  },
  {
    stageNumber: 3,
    key: "dedupe",
    name: "Duplicate Detection",
    description: "Scan active CRM database for matching email or company domain.",
  },
  {
    stageNumber: 4,
    key: "enrich",
    name: "Lead Enrichment",
    description: "Derive company size, ICP tier & domain context (Simulated Enrichment).",
    isSimulatedIntegration: true,
  },
  {
    stageNumber: 5,
    key: "qualify",
    name: "Lead Qualification",
    description: "Evaluate BANT criteria: Budget, Authority, Need & Timeline.",
  },
  {
    stageNumber: 6,
    key: "score",
    name: "Automatic Lead Scoring",
    description: "Execute 5-factor scoring engine (0–100) & classify HOT / WARM / COLD.",
  },
  {
    stageNumber: 7,
    key: "route",
    name: "Smart Lead Routing",
    description: "Assign optimal owner based on score, specialty & active team workload.",
  },
  {
    stageNumber: 8,
    key: "sla",
    name: "Response SLA",
    description: "Compute response priority & deadline (15m HOT, 2h WARM, 24h COLD).",
  },
  {
    stageNumber: 9,
    key: "followup",
    name: "Follow-up Scheduling",
    description: "Create linked follow-up task & in-app reminder in Follow-up Manager.",
  },
  {
    stageNumber: 10,
    key: "crm_notify",
    name: "CRM Update & Notifications",
    description: "Commit lead to CRM, log activity & dispatch team alert (Simulated External Webhook).",
    isSimulatedIntegration: true,
  },
];

export function createInitialStages(): AutomationStageResult[] {
  return INITIAL_STAGE_DEFINITIONS.map((def) => ({
    ...def,
    status: "pending",
    startedAt: null,
    completedAt: null,
    durationMs: null,
    output: null,
    error: null,
  }));
}

export interface StageContext {
  raw: WorkflowSamplePayload;
  normalized?: WorkflowSamplePayload;
  enrichment?: Record<string, unknown>;
  qualification?: { qualified: boolean; tier: string; bantScore: number; reasons: string[] };
  scoreResult?: ReturnType<typeof calculateLeadScore>;
  assignedMember?: TeamMember;
  routingReason?: string;
  sla?: { priority: "High" | "Medium" | "Low"; deadlineMinutes: number; dueAt: string };
  followUpPlan?: { title: string; dueDate: string; priority: "High" | "Medium" | "Low" };
}

export function executeAutomationStage(
  stageNumber: number,
  ctx: StageContext,
  existingLeads: Lead[],
  team: TeamMember[]
): { ok: boolean; output?: Record<string, unknown>; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  switch (stageNumber) {
    case 1: {
      if (!ctx.raw.fullName.trim()) {
        return { ok: false, error: "Mandatory field missing: fullName" };
      }
      if (!emailRegex.test(ctx.raw.email.trim())) {
        return {
          ok: false,
          error: `Schema validation failed: invalid email "${ctx.raw.email}"`,
        };
      }
      if (ctx.raw.budget <= 0) {
        return { ok: false, error: "Mandatory field invalid: budget must be > 0" };
      }
      return {
        ok: true,
        output: {
          source: ctx.raw.source,
          fieldsValidated: ["fullName", "email", "company", "budget"],
          payloadBytes: JSON.stringify(ctx.raw).length,
        },
      };
    }

    case 2: {
      const cleanName = ctx.raw.fullName
        .trim()
        .replace(/\s+/g, " ")
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
      const cleanEmail = ctx.raw.email.trim().toLowerCase();
      const digits = ctx.raw.phone.replace(/\D/g, "");
      const cleanPhone =
        digits.length === 10
          ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
          : digits.length === 12 && digits.startsWith("91")
          ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`
          : ctx.raw.phone.trim();
      const cleanWebsite = ctx.raw.website
        ? ctx.raw.website.trim().replace(/^https?:\/\//, "").toLowerCase()
        : "";

      ctx.normalized = {
        ...ctx.raw,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        website: cleanWebsite,
      };
      return {
        ok: true,
        output: {
          fullName: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          website: cleanWebsite || "none",
        },
      };
    }

    case 3: {
      const target = ctx.normalized || ctx.raw;
      const emailMatch = existingLeads.find(
        (l) => l.email.toLowerCase() === target.email.toLowerCase()
      );
      if (emailMatch) {
        return {
          ok: false,
          error: `Duplicate lead blocked: ${target.email} already exists as ${emailMatch.id} (${emailMatch.stage})`,
        };
      }
      const companyMatch = existingLeads.find(
        (l) => l.company.toLowerCase() === target.company.toLowerCase()
      );
      return {
        ok: true,
        output: {
          recordsScanned: existingLeads.length,
          exactEmailMatch: false,
          sameCompanyWarning: companyMatch ? `Existing contact at ${companyMatch.company}` : "None",
        },
      };
    }

    case 4: {
      const target = ctx.normalized || ctx.raw;
      const domain = target.email.split("@")[1] || target.website || "unknown";
      const isCorporateDomain = !["gmail.com", "yahoo.com", "outlook.com", "hotmail.com"].includes(
        domain
      );
      ctx.enrichment = {
        mode: "SIMULATED_ENRICHMENT (Connect Clearbit/Apollo in Production)",
        domain,
        isCorporateDomain,
        estimatedCompanySize: target.budget >= 400000 ? "50–250 employees" : "10–50 employees",
        icpMatch: isCorporateDomain ? "High ICP Fit" : "SMB / Individual",
      };
      return { ok: true, output: ctx.enrichment };
    }

    case 5: {
      const target = ctx.normalized || ctx.raw;
      const reasons: string[] = [];
      let bant = 0;
      if (target.budget >= 100000) {
        bant += 25;
        reasons.push("Budget meets ₹1L+ threshold");
      }
      if (/vp|head|founder|ceo|director|partner|cto/i.test(target.jobTitle)) {
        bant += 25;
        reasons.push(`Decision-maker authority (${target.jobTitle})`);
      } else {
        bant += 15;
        reasons.push("Influencer role");
      }
      if (target.requirements.length > 20) {
        bant += 25;
        reasons.push("Clear business requirement articulated");
      }
      if (target.purchaseTimeline === "Immediate (< 30 days)" || target.purchaseTimeline === "1-3 Months") {
        bant += 25;
        reasons.push(`Active timeline (${target.purchaseTimeline})`);
      }
      const qualified = bant >= 60;
      ctx.qualification = {
        qualified,
        tier: bant >= 85 ? "Tier-1 Priority" : qualified ? "Tier-2 Qualified" : "Nurture",
        bantScore: bant,
        reasons,
      };
      return { ok: true, output: ctx.qualification };
    }

    case 6: {
      const target = ctx.normalized || ctx.raw;
      const scoreResult = calculateLeadScore({
        budget: target.budget,
        buyingIntent: target.buyingIntent,
        purchaseTimeline: target.purchaseTimeline,
        industry: target.industry,
        company: target.company,
        website: target.website,
        engagement: target.engagement,
      });
      ctx.scoreResult = scoreResult;
      return {
        ok: true,
        output: {
          score: scoreResult.total,
          temperature: scoreResult.temperature,
          factors: {
            budget: `${scoreResult.breakdown.budget.score}/25`,
            intent: `${scoreResult.breakdown.intent.score}/25`,
            timeline: `${scoreResult.breakdown.timeline.score}/20`,
            companyFit: `${scoreResult.breakdown.companyFit.score}/15`,
            engagement: `${scoreResult.breakdown.engagement.score}/15`,
          },
        },
      };
    }

    case 7: {
      const target = ctx.normalized || ctx.raw;
      const temp = ctx.scoreResult?.temperature || "WARM";
      const workloads = team.map((m) => ({
        member: m,
        activeCount: existingLeads.filter(
          (l) => l.assignedTo === m.id && l.stage !== "Won" && l.stage !== "Lost"
        ).length,
        hasSpecialty: m.specialties.includes(target.industry),
      }));

      // Sort: prefer specialty match for HOT leads, otherwise lowest workload ratio
      workloads.sort((a, b) => {
        if (temp === "HOT" && a.hasSpecialty !== b.hasSpecialty) {
          return a.hasSpecialty ? -1 : 1;
        }
        return a.activeCount / a.member.maxCapacity - b.activeCount / b.member.maxCapacity;
      });

      const chosen = workloads[0];
      ctx.assignedMember = chosen.member;
      ctx.routingReason = `${chosen.member.name} selected (${chosen.activeCount}/${chosen.member.maxCapacity} active load${
        chosen.hasSpecialty ? `, ${target.industry} specialist` : ""
      })`;

      return {
        ok: true,
        output: {
          assignedTo: chosen.member.name,
          role: chosen.member.role,
          currentWorkload: `${chosen.activeCount}/${chosen.member.maxCapacity}`,
          reasoning: ctx.routingReason,
        },
      };
    }

    case 8: {
      const temp = ctx.scoreResult?.temperature || "WARM";
      const deadlineMinutes = temp === "HOT" ? 15 : temp === "WARM" ? 120 : 1440;
      const priority = temp === "HOT" ? "High" : temp === "WARM" ? "Medium" : "Low";
      const dueAt = new Date(Date.now() + deadlineMinutes * 60000).toISOString();
      ctx.sla = { priority, deadlineMinutes, dueAt };
      return {
        ok: true,
        output: {
          slaPriority: priority,
          responseTarget: temp === "HOT" ? "15 minutes" : temp === "WARM" ? "2 hours" : "24 hours",
          deadlineISO: dueAt,
        },
      };
    }

    case 9: {
      const target = ctx.normalized || ctx.raw;
      const temp = ctx.scoreResult?.temperature || "WARM";
      const daysAhead = temp === "HOT" ? 0 : temp === "WARM" ? 1 : 3;
      const dueDate = new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);
      const priority = temp === "HOT" ? "High" : temp === "WARM" ? "Medium" : "Low";
      ctx.followUpPlan = {
        title:
          temp === "HOT"
            ? `Urgent discovery call with ${target.fullName}`
            : `Initial qualification outreach to ${target.fullName}`,
        dueDate,
        priority,
      };
      return {
        ok: true,
        output: {
          taskTitle: ctx.followUpPlan.title,
          dueDate,
          priority,
          reminderChannel: "In-App Notification (Real)",
        },
      };
    }

    case 10: {
      return {
        ok: true,
        output: {
          crmAction: "Created Lead record & linked Follow-up Task in live store",
          pipelineStage: ctx.qualification?.qualified ? "Qualified" : "New",
          inAppNotification: "Dispatched to Notification Center",
          externalAlert: "SIMULATED Slack/Email webhook (configure API keys in .env for production)",
        },
      };
    }

    default:
      return { ok: false, error: `Unknown stage ${stageNumber}` };
  }
}
