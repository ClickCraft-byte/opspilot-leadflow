# OpsPilot LeadFlow
**Turn every enquiry into an opportunity.**

OpsPilot LeadFlow is a standalone, dark-mode SaaS CRM and 10-Stage Lead Management Automation Platform built with **Next.js 14 (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Lucide React**, and **Recharts**.

---

## Working Features
- **Overview Dashboard**: 8 live clickable KPI cards (`Total Leads`, `New`, `Qualified`, `Hot`, `Conversion Rate`, `Revenue Pipeline`, `Pending Follow-ups`, `Automation Success`), date-range filtering, Lead Growth chart, Temperature distribution, Pipeline snapshot, and Activity feed.
- **Complete CRM (CRUD)**: Add, edit, delete (with confirmation), search, multi-filter (stage, score, source, owner), sort (date, budget, score), bulk stage/owner/delete actions, CSV export, and Lead Detail drawer with notes & stage transition history.
- **5-Factor Automatic Lead Scoring Engine (`src/lib/scoring.ts`)**: Real-time 0–100 scoring across Budget (25), Buying Intent (25), Purchase Timeline (20), Company Fit (15), and Engagement (15), classifying leads as **HOT (80–100)**, **WARM (50–79)**, or **COLD (0–49)** with full factor reasoning.
- **8-Stage Interactive Kanban Sales Pipeline**: Drag-and-drop leads across `New → Qualified → Contacted → Meeting Scheduled → Proposal Sent → Negotiation → Won → Lost`, recording transition timestamps and updating dashboard/analytics immediately.
- **10-Stage Automation Studio (`src/lib/automation.ts`)**: Real step-by-step workflow engine with Start, Pause, Resume, Reset, clickable node JSON output inspector, live execution logs, failure/duplicate handling without corrupting CRM data, and run history.
- **Lead Generation Module**: Live Demo Website Enquiry Form and CSV Import with schema validation, duplicate email detection, and import summary.
- **Follow-up Management**: Create, complete, filter, and delete follow-up tasks with overdue indicators and direct lead links.
- **Analytics & Reports**: Dynamic pipeline funnel, team performance, source distribution, CSV export, and browser Print/PDF export.
- **Interactive System Architecture & Diagrams**: Visual System Architecture, Lead Lifecycle, Interactive 5-Factor Scoring Simulator, Data Flow, and Roadmap.
- **Local Persistence**: All edits persist across browser refreshes via `localStorage`, with JSON backup and one-click Demo Data reset in Settings.

---

## Simulated Features (Demo Mode)
- **Persistence**: Uses browser `localStorage` instead of a remote PostgreSQL server.
- **Stage 4 Lead Enrichment**: Generates simulated domain/ICP enrichment context (clearly labeled in UI & logs).
- **Stage 10 External Notifications**: Dispatches real in-app notifications; external Slack/Email/WhatsApp webhooks are simulated.
- **Team Accounts & RBAC**: Includes role preview (`Admin`, `Manager`, `Sales Agent`) using sample accounts without live authentication.

---

## Future Integrations Needed for Production
1. **Database & Multi-Tenant Security**: Connect **Supabase / PostgreSQL** with tenant `company_id` isolation and Row Level Security (RLS).
2. **Authentication**: Add Supabase Auth, Clerk, or NextAuth with server-side session checks.
3. **Email & Messaging**: Integrate **Resend / SendGrid** for transactional emails and **WhatsApp Business API** for SLA alerts.
4. **Enrichment**: Connect **Clearbit** or **Apollo.io** via server-side Next.js Route Handlers (keeping API keys strictly server-side).

---

## Local Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To create a production build:

```bash
npm run build
npm start
```

---

## Upload to GitHub (`opspilot-leadflow`)

1. Create a new empty repository named **`opspilot-leadflow`** on [GitHub](https://github.com/new) (do not initialize with a README).
2. Unzip `opspilot-leadflow.zip`, open a terminal inside the `opspilot-leadflow` folder, and run:

```bash
git init
git add .
git commit -m "Initial commit: OpsPilot LeadFlow SaaS CRM & Automation Platform"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/opspilot-leadflow.git
git push -u origin main
```

---

## Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Click **Import** next to your **`opspilot-leadflow`** repository.
3. Vercel automatically detects **Next.js** (`npm run build`). No environment variables are required for Demo Mode.
4. Click **Deploy** — your live SaaS URL will be ready in ~60 seconds.
