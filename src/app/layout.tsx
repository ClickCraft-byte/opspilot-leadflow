import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LeadFlowProvider } from "@/context/LeadFlowContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "OpsPilot LeadFlow — SaaS CRM & Lead Automation Platform",
  description:
    "Turn every enquiry into an opportunity. Interactive dark-mode SaaS CRM with 5-factor automatic lead scoring, 8-stage Kanban pipeline, and 10-stage Automation Studio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-[#060814] text-slate-100`}>
        <LeadFlowProvider>{children}</LeadFlowProvider>
      </body>
    </html>
  );
}
