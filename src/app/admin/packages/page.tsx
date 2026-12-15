import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUsers, getBookedAdWeeks, getUserPackages, requireAdmin } from "@/lib/admin";
import { getPricing } from "@/lib/plans";
import { PAY_METHODS } from "@/lib/pricing";
import { setPremium, revokeAdSlot } from "@/app/admin/actions";
import { formatMoney, timeAgo, initials } from "@/lib/format";
import { currentWeek, weekLabel, weekDates } from "@/lib/weeks";
import { STATUS_LABEL } from "@/lib/types";
import { ProductLogo } from "@/components/product-logo";
import { Icon } from "@/components/icon";
import { GrantForm } from "./grant-form";
import ui from "@/components/console.module.css";
import styles from "./packages.module.css";

// Per-visitor page (session, search query or one-time token): rendered per request, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Packages" };

const KIND: Record<string, string> = { premium: "Premium", ad_feed: "Feed ad", ad_sidebar: "Sidebar ad" };

export default async function AdminPackagesPage({ searchParams }: PageProps<"/admin/packages">) {
  await requireAdmin("/admin/packages");
  const sp = await searchParams;
  const userId = typeof sp.user === "string" ? sp.user : "";
  return userId ? <UserPackages userId={userId} /> : <PickUser q={typeof sp.q === "string" ? sp.q : ""} page={Number(sp.page) || 1} />;
}

/** Step 1: find the user. */
async function PickUser({ q, page }: { q: string; page: number }) {
  const { rows, hasNext } = await getAdminUsers({ q, page });
  const qs = (n: number) => `?${new URLSearchParams({ ...(q && { q }), page: String(n) })}`;
  return (
    <>
      <header className={ui.head}>
        <div>
          <h1>Packages</h1>
          <p>Assign or upgrade a package for any user: Premium or ad weeks on their products, free or paid offline (cash, UPI, bank).</p>
        </div>
        <form role="search" className={ui.filters}>
          <input name="q" type="search" className="input" placeholder="Search email, name or username…" defaultValue={q} aria-label="Search users" style={{ width: 280 }} />
        </form>
      </header>

      <div className={ui.tableWrap}>
        <table className={ui.table}>
          <thead>
            <tr><th>User</th><th>Email</th><th className={ui.num}>Products</th><th>Joined</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className={ui.cellProduct} style={{ minWidth: 180 }}>
                    <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: "50%", background: "var(--surface-2)", fontSize: "var(--text-xs)", fontWeight: 700 }}>
                      {initials(u.full_name)}
                    </span>
                    <div>
                      <strong>{u.full_name ?? u.username ?? "—"}</strong>
                      {u.username && <span>@{u.username}</span>}
                    </div>
                  </div>
                </td>
                <td>{u.email}</td>
                <td className={ui.num}>{u.product_count}</td>
                <td className="muted" style={{ whiteSpace: "nowrap" }}>{timeAgo(u.created_at)}</td>
                <td>
                  <div className={ui.rowActions}>
                    <Link href={`/admin/packages?user=${u.id}`} className="btn btn-ghost btn-sm"><Icon name="gift" size={14} />Manage packages</Link>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={5} className="muted" style={{ textAlign: "center", padding: "var(--space-8)" }}>No users found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {(page > 1 || hasNext) && (
        <div className={ui.pager}>
          <span>Page {page}</span>
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            {page > 1 && <Link href={qs(page - 1)} className="btn btn-ghost btn-sm">← Prev</Link>}
            {hasNext && <Link href={qs(page + 1)} className="btn btn-ghost btn-sm">Next →</Link>}
          </div>
        </div>
      )}
    </>
  );
}

/** Step 2: one user's products, what each has now, and what to assign. */
async function UserPackages({ userId }: { userId: string }) {
  const [data, booked, pricing] = await Promise.all([getUserPackages(userId), getBookedAdWeeks(), getPricing()]);
  if (!data) notFound();
  const { user, products, payments } = data;

  return (
    <>
      <header className={ui.head}>
        <div>
          <Link href="/admin/packages" className="muted">← All users</Link>
          <h1>{user.full_name ?? user.username ?? "User"}</h1>
          <p>
            {user.email ?? "No email"}
            {user.username && <> · <Link href={`/u/${user.username}`}>@{user.username}</Link></>}
            {user.banned && <span className="badge" data-status="rejected" style={{ marginLeft: 6 }}>Banned</span>}
          </p>
        </div>
      </header>

      {products.length === 0 ? (
        <p className="panel muted">This user has no products yet. Packages are attached to a product, so there is nothing to assign.</p>
      ) : (
        <div className={styles.products}>
          {products.map((p) => (
            <section key={p.id} className={`panel ${styles.card}`} aria-label={p.name}>
              <header className={styles.cardHead}>
                <ProductLogo name={p.name} src={p.logo_url} size={40} />
                <div>
                  <Link href={`/p/${p.slug}`}><strong>{p.name}</strong></Link>
                  <small className="muted">{STATUS_LABEL[p.status] ?? p.status}</small>
                </div>
              </header>

              <ul className={styles.current} aria-label="Current packages">
                <li>
                  {p.is_premium ? (
                    <>
                      <span className="badge" data-status="approved">Premium</span>
                      {p.premium_since && <small className="muted">since {timeAgo(p.premium_since)}</small>}
                      <form action={setPremium}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="on" value="0" />
                        <button className="btn btn-ghost btn-sm">Remove</button>
                      </form>
                    </>
                  ) : (
                    <span className="badge">Free listing</span>
                  )}
                </li>
                {p.ads.map((a) => (
                  <li key={a.id}>
                    <span className="badge" data-status={a.status === "active" ? "approved" : "pending"}>{a.placement === "feed" ? "Feed ad" : "Sidebar ad"}</span>
                    <span>{weekLabel(a.iso_week, true)}</span>
                    <small className="muted">{weekDates(a.iso_week)}{a.status === "reserved" && " · checkout in progress"}</small>
                    <form action={revokeAdSlot}>
                      <input type="hidden" name="id" value={a.id} />
                      <button className="btn btn-ghost btn-sm" title="Free this week">Revoke</button>
                    </form>
                  </li>
                ))}
              </ul>

              <GrantForm productId={p.id} live={p.status === "approved"} isPremium={p.is_premium} booked={booked} thisWeek={currentWeek()} pricing={pricing} />
            </section>
          ))}
        </div>
      )}

      <section className="panel" aria-labelledby="pkg-history">
        <h2 id="pkg-history" style={{ fontSize: "var(--text-lg)", marginBottom: "var(--space-3)" }}>History</h2>
        {payments.length === 0 ? (
          <p className="muted">No purchases or grants yet.</p>
        ) : (
          <div className={ui.tableWrap}>
            <table className={ui.table}>
              <thead><tr><th>Product</th><th>Package</th><th>Source</th><th className={ui.num}>Amount</th><th>When</th></tr></thead>
              <tbody>
                {payments.map((r) => (
                  <tr key={r.id}>
                    <td>{r.product ? <Link href={`/p/${r.product.slug}`}>{r.product.name}</Link> : "—"}</td>
                    <td>{KIND[r.kind] ?? r.kind}{r.weeks.length > 0 && <span className="muted"> · {r.weeks.map((w) => `${weekLabel(w)} (${weekDates(w)})`).join(", ")}</span>}</td>
                    <td>
                      {r.provider === "admin"
                        ? <span className="badge" data-status="approved">By admin: {PAY_METHODS[r.method ?? "free"]}</span>
                        : <span className="badge" data-status={r.status === "paid" ? "approved" : "pending"}>{r.status === "paid" ? "Paid" : r.status}</span>}
                      {r.note && <small className="muted" style={{ display: "block" }}>{r.note}</small>}
                    </td>
                    <td className={ui.num}>{r.amount_cents === 0 ? "Free" : formatMoney(r.amount_cents, r.currency)}</td>
                    <td className="muted" style={{ whiteSpace: "nowrap" }}>{timeAgo(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
