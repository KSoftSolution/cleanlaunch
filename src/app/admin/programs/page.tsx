import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { CHECKED_ON, PROGRAMS } from "@/lib/programs-data";
import { createClient } from "@/lib/supabase/server";
import styles from "@/components/console.module.css";

// Per-visitor page: rendered per request, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Startup programs" };

type Total = { program: string; clicks: number; applied: number; approved: number; rejected: number };
const RANGES = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All time"]] as const;
const ZERO = { clicks: 0, applied: 0, approved: 0, rejected: 0 };

export default async function AdminProgramsPage({ searchParams }: PageProps<"/admin/programs">) {
  await requireAdmin("/admin/programs");
  const { days } = await searchParams;
  const range = RANGES.find(([key]) => key === days)?.[0] ?? "30";
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("program_totals", { p_days: range === "all" ? null : Number(range) });
  const missing = error?.code === "PGRST202" || error?.code === "42883";
  if (error && !missing) console.error("[admin.programs]", error.code, error.message);
  const totals = new Map(((data ?? []) as Total[]).map((t) => [t.program, t]));
  const rows = PROGRAMS.map((p) => ({ ...p, ...(totals.get(p.slug) ?? ZERO) })).sort((a, b) => b.clicks - a.clicks || b.applied - a.applied);
  const sum = (key: keyof typeof ZERO) => rows.reduce((n, r) => n + Number(r[key]), 0);

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>Startup programs</h1>
          <p>Which programs founders open and where members say they applied. One click per visitor and day. Offers last checked {CHECKED_ON}.</p>
        </div>
        <nav className={styles.filters} aria-label="Period">
          {RANGES.map(([key, label]) => <Link key={key} href={`/admin/programs?days=${key}`} className={`btn btn-sm ${key === range ? "btn-primary" : "btn-ghost"}`} aria-current={key === range ? "page" : undefined}>{label}</Link>)}
        </nav>
      </header>

      {missing && <p className="notice" role="alert">Run migration 0046 to start counting clicks and applications.</p>}
      {error && !missing && <p className="notice" role="alert">Could not load the numbers. Please refresh the page.</p>}

      <div className={styles.kpis}>
        <div className={styles.kpi}><span>Clicks</span><strong>{sum("clicks")}</strong></div>
        <div className={styles.kpi}><span>Applied</span><strong>{sum("applied")}</strong></div>
        <div className={styles.kpi}><span>Got it</span><strong>{sum("approved")}</strong></div>
      </div>

      <div className={styles.tableWrap} style={{ marginTop: "var(--space-6)" }}>
        <table className={styles.table}>
          <thead><tr><th>Program</th><th className={styles.num}>Clicks</th><th className={styles.num}>Applied</th><th className={styles.num}>Got it</th><th className={styles.num}>Said no</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug}>
                <td><a href={r.url} target="_blank" rel="noopener"><strong>{r.name}</strong></a></td>
                <td className={styles.num}>{r.clicks}</td><td className={styles.num}>{r.applied}</td><td className={styles.num}>{r.approved}</td><td className={styles.num}>{r.rejected}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
