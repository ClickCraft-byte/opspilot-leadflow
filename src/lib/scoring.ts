import {
  BuyingIntent,
  EngagementLevel,
  LeadScoreResult,
  LeadTemperature,
  PurchaseTimeline,
} from "@/types";

export interface ScoringInput {
  budget: number;
  buyingIntent: BuyingIntent;
  purchaseTimeline: PurchaseTimeline;
  industry: string;
  company: string;
  website?: string;
  engagement: EngagementLevel;
}

const TARGET_INDUSTRIES = [
  "SaaS & Technology",
  "Marketing Agency",
  "IT Services",
  "FinTech",
  "E-Commerce",
  "Consulting",
];

export function calculateLeadScore(input: ScoringInput): LeadScoreResult {
  // 1. Budget (max 25)
  let budgetScore = 5;
  let budgetReason = "Early exploratory budget (< ₹50K)";
  if (input.budget >= 500000) {
    budgetScore = 25;
    budgetReason = "Enterprise-tier budget (≥ ₹5L)";
  } else if (input.budget >= 250000) {
    budgetScore = 21;
    budgetReason = "Strong mid-market budget (₹2.5L–₹5L)";
  } else if (input.budget >= 100000) {
    budgetScore = 16;
    budgetReason = "Qualified commercial budget (₹1L–₹2.5L)";
  } else if (input.budget >= 50000) {
    budgetScore = 11;
    budgetReason = "Starter SMB budget (₹50K–₹1L)";
  }

  // 2. Buying Intent (max 25)
  let intentScore = 8;
  let intentReason = "Passive research / low immediate intent";
  if (input.buyingIntent === "High") {
    intentScore = 25;
    intentReason = "Explicit purchase readiness & active evaluation";
  } else if (input.buyingIntent === "Medium") {
    intentScore = 16;
    intentReason = "Comparing solutions with defined pain points";
  }

  // 3. Purchase Timeline (max 20)
  let timelineScore = 5;
  let timelineReason = "Long-horizon planning (6+ months)";
  if (input.purchaseTimeline === "Immediate (< 30 days)") {
    timelineScore = 20;
    timelineReason = "Urgent buying window (< 30 days)";
  } else if (input.purchaseTimeline === "1-3 Months") {
    timelineScore = 15;
    timelineReason = "Near-term quarterly implementation (1–3 months)";
  } else if (input.purchaseTimeline === "3-6 Months") {
    timelineScore = 10;
    timelineReason = "Mid-term roadmap evaluation (3–6 months)";
  }

  // 4. Company Fit (max 15)
  let companyFitScore = 6;
  const reasons: string[] = [];
  if (TARGET_INDUSTRIES.includes(input.industry)) {
    companyFitScore += 6;
    reasons.push(`Ideal ICP vertical (${input.industry})`);
  } else {
    reasons.push(`Secondary vertical (${input.industry || "General"})`);
  }
  if (input.website && input.website.trim().length > 4) {
    companyFitScore += 3;
    reasons.push("Verified company domain");
  } else if (input.company && input.company.trim().length > 2) {
    companyFitScore += 1;
    reasons.push("Named organization");
  }
  companyFitScore = Math.min(15, companyFitScore);

  // 5. Engagement (max 15)
  let engagementScore = 5;
  let engagementReason = "Minimal touchpoints recorded";
  if (input.engagement === "High") {
    engagementScore = 15;
    engagementReason = "High responsiveness (form/demo/replies)";
  } else if (input.engagement === "Medium") {
    engagementScore = 10;
    engagementReason = "Moderate engagement with outreach";
  }

  const total = Math.min(
    100,
    Math.max(
      0,
      budgetScore + intentScore + timelineScore + companyFitScore + engagementScore
    )
  );

  let temperature: LeadTemperature = "COLD";
  if (total >= 80) temperature = "HOT";
  else if (total >= 50) temperature = "WARM";

  const summary =
    temperature === "HOT"
      ? "Priority opportunity — fast-track to senior AE within 15 min SLA."
      : temperature === "WARM"
      ? "Qualified prospect — schedule discovery call & nurture sequence."
      : "Early-stage lead — enroll in automated educational drip.";

  return {
    total,
    temperature,
    breakdown: {
      budget: { score: budgetScore, max: 25, reason: budgetReason },
      intent: { score: intentScore, max: 25, reason: intentReason },
      timeline: { score: timelineScore, max: 20, reason: timelineReason },
      companyFit: { score: companyFitScore, max: 15, reason: reasons.join(" · ") },
      engagement: { score: engagementScore, max: 15, reason: engagementReason },
    },
    summary,
  };
}
