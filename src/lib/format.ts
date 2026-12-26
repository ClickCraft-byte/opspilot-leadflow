import { CurrencyCode } from "@/types";

export function formatCurrency(amountInINR: number, currency: CurrencyCode = "INR"): string {
  if (currency === "USD") {
    const usd = amountInINR / 84;
    if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(2)}M`;
    if (usd >= 1_000) return `$${(usd / 1_000).toFixed(1)}K`;
    return `$${Math.round(usd).toLocaleString("en-US")}`;
  }
  if (amountInINR >= 10_000_000) return `₹${(amountInINR / 10_000_000).toFixed(2)}Cr`;
  if (amountInINR >= 100_000) return `₹${(amountInINR / 100_000).toFixed(1)}L`;
  if (amountInINR >= 1_000) return `₹${(amountInINR / 1_000).toFixed(0)}K`;
  return `₹${Math.round(amountInINR).toLocaleString("en-IN")}`;
}

export function formatExactCurrency(amountInINR: number, currency: CurrencyCode = "INR"): string {
  if (currency === "USD") {
    return `$${Math.round(amountInINR / 84).toLocaleString("en-US")}`;
  }
  return `₹${Math.round(amountInINR).toLocaleString("en-IN")}`;
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatShortDate(iso);
}

export function isOverdue(dueDate: string, status: string): boolean {
  if (status === "Completed") return false;
  const today = new Date().toISOString().slice(0, 10);
  return dueDate < today;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
