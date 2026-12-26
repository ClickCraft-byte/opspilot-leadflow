export type PipelineStage =
  | "New"
  | "Qualified"
  | "Contacted"
  | "Meeting Scheduled"
  | "Proposal Sent"
  | "Negotiation"
  | "Won"
  | "Lost";

export type LeadTemperature = "HOT" | "WARM" | "COLD";

export type LeadSource =
  | "Website Form"
  | "LinkedIn Ads"
  | "Google Ads"
  | "Referral"
  | "Cold Outreach"
  | "CSV Import"
  | "Partner";

export type BuyingIntent = "High" | "Medium" | "Low";

export type PurchaseTimeline =
  | "Immediate (< 30 days)"
  | "1-3 Months"
  | "3-6 Months"
  | "6+ Months";

export type EngagementLevel = "High" | "Medium" | "Low";

export type UserRole = "Admin" | "Manager" | "Sales Agent";

export type CurrencyCode = "INR" | "USD";

export interface ScoreFactorBreakdown {
  budget: { score: number; max: 25; reason: string };
  intent: { score: number; max: 25; reason: string };
  timeline: { score: number; max: 20; reason: string };
  companyFit: { score: number; max: 15; reason: string };
  engagement: { score: number; max: 15; reason: string };
}

export interface LeadScoreResult {
  total: number;
  temperature: LeadTemperature;
  breakdown: ScoreFactorBreakdown;
  summary: string;
}

export interface PipelineTransition {
  id: string;
  fromStage: PipelineStage | null;
  toStage: PipelineStage;
  timestamp: string;
  changedBy: string;
}

export interface LeadNote {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  jobTitle: string;
  source: LeadSource;
  industry: string;
  budget: number; // stored in INR base or USD depending on display; numeric value
  requirements: string;
  buyingIntent: BuyingIntent;
  purchaseTimeline: PurchaseTimeline;
  engagement: EngagementLevel;
  score: number;
  temperature: LeadTemperature;
  scoreBreakdown: ScoreFactorBreakdown;
  assignedTo: string; // TeamMember id
  stage: PipelineStage;
  createdAt: string;
  lastContactedAt: string | null;
  nextFollowUpAt: string | null;
  notes: LeadNote[];
  transitions: PipelineTransition[];
}

export type TaskPriority = "High" | "Medium" | "Low";
export type TaskStatus = "Pending" | "Completed";

export interface FollowUpTask {
  id: string;
  leadId: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  assignedTo: string; // TeamMember id
  status: TaskStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  avatarColor: string;
  maxCapacity: number;
  specialties: string[];
}

export type ActivityType =
  | "lead_created"
  | "lead_updated"
  | "lead_deleted"
  | "stage_changed"
  | "score_updated"
  | "followup_created"
  | "followup_completed"
  | "automation_run"
  | "lead_assigned"
  | "note_added"
  | "csv_import";

export interface ActivityLog {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  leadId?: string;
  actor: string;
  timestamp: string;
}

export type StageExecutionStatus = "pending" | "running" | "success" | "failed";

export interface AutomationStageResult {
  stageNumber: number;
  key: string;
  name: string;
  description: string;
  status: StageExecutionStatus;
  startedAt: string | null;
  completedAt: string | null;
  durationMs: number | null;
  output: Record<string, unknown> | null;
  error: string | null;
  isSimulatedIntegration?: boolean;
}

export interface AutomationRun {
  id: string;
  leadName: string;
  leadEmail: string;
  scenario: string;
  status: "running" | "paused" | "completed" | "failed";
  startedAt: string;
  completedAt: string | null;
  stages: AutomationStageResult[];
  logs: { timestamp: string; level: "info" | "success" | "warn" | "error"; message: string }[];
  createdLeadId?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  timestamp: string;
}

export type NavSection =
  | "dashboard"
  | "leads"
  | "lead-gen"
  | "automation"
  | "pipeline"
  | "followups"
  | "analytics"
  | "architecture"
  | "logs"
  | "team"
  | "settings";

export const PIPELINE_STAGES: PipelineStage[] = [
  "New",
  "Qualified",
  "Contacted",
  "Meeting Scheduled",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost",
];

export const LEAD_SOURCES: LeadSource[] = [
  "Website Form",
  "LinkedIn Ads",
  "Google Ads",
  "Referral",
  "Cold Outreach",
  "CSV Import",
  "Partner",
];

export const INDUSTRIES = [
  "SaaS & Technology",
  "Marketing Agency",
  "IT Services",
  "FinTech",
  "E-Commerce",
  "Healthcare",
  "Consulting",
  "Manufacturing",
  "Real Estate",
  "Education",
];
