import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { AdminTransaction } from "@/lib/admin";
import { fmt } from "@/lib/payments";

export const adminCard = "rounded-[8px] border border-border bg-card p-5";
export const adminInput = "h-10 w-full rounded-[6px] border border-input bg-background px-3 text-sm outline-hidden focus:border-primary";
export const text = (v: unknown, fallback = "—") => typeof v === "string" && v ? v : typeof v === "number" ? String(v) : fallback;
export function StatusPill({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${status === "successful" || status === "verified" || status === "active" ? "bg-success/10 text-success" : status === "failed" || status === "rejected" || status === "disabled" ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"}`}>{status}</span>;
}
export function AdminTxTable({ rows, empty = "No transactions found." }: { rows: AdminTransaction[]; empty?: string }) {
  if (!rows.length) return <p className="py-8 text-center text-sm text-muted-foreground">{empty}</p>;
  return <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-sm">
    <thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2 pr-4">Transaction</th><th className="pr-4">Business</th><th className="pr-4">Customer</th><th className="pr-4">Amount</th><th className="pr-4">Status</th><th className="pr-4">Date</th><th /></tr></thead>
    <tbody className="divide-y divide-border">{rows.map((t) => <tr key={`${t.source}:${t.id}`}>
      <td className="py-3 pr-4"><p className="font-medium">{t.kind}</p><p className="max-w-44 truncate font-mono text-xs text-muted-foreground">{t.id}</p><p className="text-xs text-muted-foreground">{t.source}</p></td>
      <td className="pr-4"><Link to="/admin" search={{ view: "businesses", business: t.businessId, section: "overview" }} className="font-medium text-primary hover:underline">{t.businessName}</Link></td>
      <td className="max-w-40 truncate pr-4">{t.customer}</td><td className="whitespace-nowrap pr-4 font-semibold">{fmt(t.amount, t.currency || "USD")}</td>
      <td className="pr-4"><StatusPill status={t.status} /></td><td className="whitespace-nowrap pr-4 text-xs text-muted-foreground">{t.createdAt ? new Date(t.createdAt).toLocaleString() : "—"}</td>
      <td className="text-right"><Link to="/admin" search={{ view: "transactions", tx: t.id }} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-primary hover:bg-secondary">Details<ArrowRight className="h-3 w-3" /></Link></td>
    </tr>)}</tbody>
  </table></div>;
}
export function RecordDetails({ record, hide = [] }: { record: Record<string, unknown> | null | undefined; hide?: string[] }) {
  if (!record) return <p className="text-sm text-muted-foreground">No record is available.</p>;
  const entries = Object.entries(record).filter(([k]) => !hide.includes(k));
  if (!entries.length) return <p className="text-sm text-muted-foreground">No details are available.</p>;
  return <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{entries.map(([key, value]) => <div key={key} className="min-w-0"><dt className="text-xs capitalize text-muted-foreground">{key.replaceAll("_", " ")}</dt><dd className="mt-0.5 break-words text-sm font-medium">{typeof value === "object" && value !== null ? JSON.stringify(value) : text(value)}</dd></div>)}</dl>;
}
export function RecordList({ records, title }: { records: Record<string, unknown>[]; title: string }) {
  if (!records.length) return <p className="py-6 text-center text-sm text-muted-foreground">No {title.toLowerCase()} records found.</p>;
  return <div className="space-y-3">{records.map((r, i) => <details key={text(r["id"], String(i))} className="rounded-[8px] border border-border p-4"><summary className="cursor-pointer text-sm font-semibold">{text(r["business_name"], text(r["name"], text(r["title"], `${title} ${i + 1}`)))}</summary><div className="mt-4"><RecordDetails record={r} /></div></details>)}</div>;
}
