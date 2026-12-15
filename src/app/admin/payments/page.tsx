import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { formatMoney, timeAgo } from "@/lib/format";
import { weekLabel } from "@/lib/weeks";
import { PAY_METHODS, type PayMethod } from "@/lib/pricing";
import styles from "@/components/console.module.css";

// Per-visitor page (session, search query or one-time token): rendered per request, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Payments" };

const KIND: Record<string, string> = { premium: "Premium", ad_feed: "Feed ad", ad_sidebar: "Sidebar ad" };

type Row = {
  id: string; kind: string; weeks: string[]; amount_cents: number; currency: string; status: string;
  needs_attention: boolean; provider: string | null; method?: PayMethod | null; note?: string | null; created_at: string; product: { name: string; slug: string } | null;
};

export default async function AdminPaymentsPage() {
  await requireAdmin();
  const supabase = await createClient(); // RLS: admins read all payments
  const { data, error } = await supabase
    .from("payments")
    .select("*, product:products(name, slug)") // * so the page still loads before migration 0023 adds method + note
    .neq("status", "failed")
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (error ? [] : data ?? []) as unknown as Row[];
  const paid = rows.filter((r) => r.status === "paid");
  const total = paid.reduce<Record<string, number>>((a, r) => ({ ...a, [r.currency]: (a[r.currency] ?? 0) + r.amount_cents }), {});

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1>Payments</h1>
          <p className="muted">Premium upgrades and ad bookings. Total received: {Object.entries(total).map(([c, v]) => formatMoney(v, c)).join(" · ") || "none yet"}</p>
        </div>
      </div>
      {error?.code === "42P01" && <p className="notice">Run migration 0009 to enable payments.</p>}
      <section className="panel" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--text-sm)" }}>
          <thead><tr style={{ textAlign: "left" }}><th>Product</th><th>Item</th><th>Amount</th><th>Status</th><th>When</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="muted" style={{ padding: "var(--space-4) 0" }}>No payments yet.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id} style={{ borderTop: "1px solid var(--border)" }}>
                <td className="ugc" style={{ padding: "8px 8px 8px 0" }}>{r.product ? <Link href={`/p/${r.product.slug}`}>{r.product.name}</Link> : "—"}</td>
                <td>{KIND[r.kind] ?? r.kind}{r.weeks.length > 0 && <span className="muted"> · {r.weeks.map((w) => weekLabel(w)).join(", ")}</span>}</td>
                <td>{formatMoney(r.amount_cents, r.currency)}</td>
                <td>
                  <span className="badge" data-status={r.status === "paid" ? "approved" : r.status === "pending" ? "pending" : "rejected"}>{r.status}</span>
                  {r.provider === "admin" && <span className="badge" style={{ marginLeft: 4 }}>by admin: {PAY_METHODS[r.method ?? "free"]}</span>}
                  {r.note && <small className="muted" style={{ display: "block" }}>{r.note}</small>}
                  {r.needs_attention && <span className="badge" data-status="rejected" style={{ marginLeft: 4 }}>needs refund</span>}
                </td>
                <td className="muted">{timeAgo(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
