import type { Metadata } from "next";
import Link from "next/link";
import { addDirectoryOrderItem, addDirectoryOrderTask, deleteDirectoryPlan, deleteGrowthTarget, saveGrowthTarget, setGrowthTargetActive, updateDirectoryOrder, updateDirectoryOrderItem, updateDirectoryOrderTask } from "@/app/admin/actions";
import { Icon } from "@/components/icon";
import { getAdminDirectories, getAdminDirectoryService, requireAdmin } from "@/lib/admin";
import { ITEM_LABEL, KIND_LABEL, ORDER_LABEL, TASK_LABEL, planParts, type ItemStatus, type TaskKind, type TaskStatus } from "@/lib/directory-service";
import { formatMoney } from "@/lib/format";
import { CURRENCY } from "@/lib/pricing";
import { ConfirmButton } from "../confirm-button";
import { PlanForm } from "./plan-form";
import consoleStyles from "@/components/console.module.css";
import styles from "../directories.module.css";

// Per-visitor page (session): rendered per request, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Submission orders" };

const ITEM_STATUSES = Object.keys(ITEM_LABEL) as ItemStatus[];
const TASK_STATUSES = Object.keys(TASK_LABEL) as TaskStatus[];
const KINDS = Object.keys(KIND_LABEL) as TaskKind[];
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric" }) : "");

export default async function AdminDirectoryOrdersPage() {
  await requireAdmin("/admin/directories/orders");
  const [{ plans, orders, targets, missing, v1 }, { rows: directories }] = await Promise.all([getAdminDirectoryService(), getAdminDirectories()]);
  const open = orders.filter((o) => o.status === "paid" || o.status === "in_progress");
  const revenue = orders.filter((o) => o.status !== "refunded").reduce((n, o) => n + o.amount_cents, 0);

  return (
    <>
      <div className={consoleStyles.head}>
        <div>
          <h1>Submission orders</h1>
          <p>&ldquo;We submit for you&rdquo; packages. {open.length} open {open.length === 1 ? "order" : "orders"} · {formatMoney(revenue, CURRENCY)} received.</p>
        </div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <Link href="/admin/directories" className="btn btn-ghost btn-sm"><Icon name="arrowLeft" size={14} />Directories</Link>
          <Link href="/directories/autosubmit" className="btn btn-ghost btn-sm" target="_blank">View public page</Link>
        </div>
      </div>

      {missing && <p className="notice" role="alert">Run migration 0026 to sell submission packages.</p>}
      {!missing && v1 && <p className="notice" role="alert">Run migration 0027 to add social profiles and backlinks to packages.</p>}

      <section className="panel" style={{ display: "grid", gap: "var(--space-3)" }}>
        <h2 style={{ fontSize: "var(--text-lg)" }}>Packages</h2>
        <p className="muted" style={{ fontSize: "var(--text-sm)" }}>Set your prices, then tick &ldquo;On sale&rdquo;. Nothing is sold until at least one package is on. Past orders keep the price they paid.</p>
        <ul className={styles.list}>
          {plans.map((p) => (
            <li key={p.id} data-hidden={!p.is_active || undefined}>
              <details>
                <summary>
                  <span className={styles.name}>
                    <strong>{p.name}</strong>
                    <small>{planParts(p).join(" · ")} · {p.delivery_days} days</small>
                  </span>
                  <span className={styles.stat}>{formatMoney(p.price_cents, CURRENCY)}<small>one-time</small></span>
                  {!p.is_active && <span className={styles.badge}>Off</span>}
                  <Icon name="edit" size={16} />
                </summary>
                <PlanForm plan={p} />
                <div className={styles.rowActions}>
                  <form action={deleteDirectoryPlan}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmButton message={`Delete the ${p.name} package? Orders already paid are kept.`}><Icon name="trash" size={14} />Delete</ConfirmButton>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ul>
        <details className={styles.add}>
          <summary><Icon name="plus" size={16} />Add a package</summary>
          <PlanForm key={plans.length} />
        </details>
      </section>

      {!v1 && !missing && (
        <section className="panel" style={{ display: "grid", gap: "var(--space-3)" }}>
          <h2 style={{ fontSize: "var(--text-lg)" }}>Social platforms &amp; backlink sources</h2>
          <p className="muted" style={{ fontSize: "var(--text-sm)" }}>New orders take the first active ones in this order. Add only backlink sources you really work with (guest posts, podcasts, &ldquo;alternatives&rdquo; lists). Never paid link farms.</p>
          <datalist id="growth-targets">{targets.map((t) => <option key={t.id} value={t.name} />)}</datalist>
          {KINDS.map((k) => (
            <div key={k} style={{ display: "grid", gap: "var(--space-2)" }}>
              <h3 style={{ fontSize: "var(--text-sm)" }}>{k === "social" ? "Social platforms" : "Backlink sources"}</h3>
              <ul className={styles.targets}>
                {targets.filter((t) => t.kind === k).map((t) => (
                  <li key={t.id} data-hidden={!t.is_active || undefined}>
                    <span>{t.url ? <a href={t.url} target="_blank" rel="noopener noreferrer nofollow">{t.name}</a> : t.name}{t.note && <small> · {t.note}</small>}</span>
                    <form action={setGrowthTargetActive}>
                      <input type="hidden" name="id" value={t.id} />
                      <input type="hidden" name="active" value={t.is_active ? "0" : "1"} />
                      <button className="btn btn-ghost btn-sm">{t.is_active ? "Turn off" : "Turn on"}</button>
                    </form>
                    <form action={deleteGrowthTarget}>
                      <input type="hidden" name="id" value={t.id} />
                      <ConfirmButton message={`Delete ${t.name}?`}><Icon name="trash" size={14} /></ConfirmButton>
                    </form>
                  </li>
                ))}
                {targets.every((t) => t.kind !== k) && <li className="muted">None yet.</li>}
              </ul>
            </div>
          ))}
          <form action={saveGrowthTarget} className={styles.orderForm}>
            <label>Type
              <select name="kind" className="input">{KINDS.map((k) => <option key={k} value={k}>{k === "social" ? "Social platform" : "Backlink source"}</option>)}</select>
            </label>
            <label className={styles.grow}>Name<input name="name" className="input" required minLength={2} maxLength={60} placeholder="e.g. SaaS Weekly guest post" /></label>
            <label className={styles.grow}>Website <small>optional</small><input name="url" type="url" className="input" pattern="https://.*" maxLength={200} placeholder="https://" /></label>
            <label className={styles.grow}>Note <small>optional</small><input name="note" className="input" maxLength={200} placeholder="DR 60, dofollow, 2 weeks" /></label>
            <button className="btn btn-primary btn-sm"><Icon name="plus" size={14} />Add</button>
          </form>
        </section>
      )}

      <section style={{ display: "grid", gap: "var(--space-3)" }}>
        <h2 style={{ fontSize: "var(--text-lg)" }}>Orders</h2>
        {orders.length === 0 && <p className="muted">No paid orders yet.</p>}
        <ul className={styles.list}>
          {orders.map((o) => {
            const items = o.directory_order_items;
            const sent = items.filter((i) => i.status === "submitted" || i.status === "live").length;
            const live = items.filter((i) => i.status === "live").length;
            const due = o.paid_at ? new Date(new Date(o.paid_at).getTime() + o.delivery_days * 86_400_000).toISOString() : null;
            const late = due && (o.status === "paid" || o.status === "in_progress") && due < new Date().toISOString();
            const inOrder = new Set(items.map((i) => i.directory_id));
            return (
              <li key={o.id}>
                <details>
                  <summary>
                    <span className={styles.name}>
                      <strong>{o.product_name}</strong>
                      <small>{o.plan_name} ({planParts(o).join(", ")}) · {formatMoney(o.amount_cents, o.currency)} · paid {day(o.paid_at)}{due ? ` · due ${day(due)}` : ""}</small>
                    </span>
                    <span className={styles.stat}>{sent + o.directory_order_tasks.filter((t) => t.status === "done").length}/{o.directory_count + o.directory_order_tasks.length}<small>{live} live</small></span>
                    <span className={styles.badge} style={late ? { color: "var(--danger)" } : undefined}>{late ? "Late" : ORDER_LABEL[o.status]}</span>
                    <Icon name="edit" size={16} />
                  </summary>

                  <dl className={styles.brief}>
                    <div><dt>Website</dt><dd><a href={o.product_url} target="_blank" rel="noopener noreferrer nofollow">{o.product_url}</a></dd></div>
                    <div><dt>Tagline</dt><dd>{o.tagline}</dd></div>
                    <div><dt>Description</dt><dd>{o.description}</dd></div>
                    <div><dt>Email</dt><dd>{o.contact_email}</dd></div>
                    {o.notes && <div><dt>Notes</dt><dd>{o.notes}</dd></div>}
                  </dl>

                  <form action={updateDirectoryOrder} className={styles.orderForm}>
                    <input type="hidden" name="id" value={o.id} />
                    <label>Status
                      <select name="status" className="input" defaultValue={o.status === "pending" || o.status === "failed" ? "paid" : o.status}>
                        <option value="paid">{ORDER_LABEL.paid}</option>
                        <option value="in_progress">{ORDER_LABEL.in_progress}</option>
                        <option value="done">Done (emails the report)</option>
                        <option value="refunded">{ORDER_LABEL.refunded}</option>
                      </select>
                    </label>
                    <label className={styles.grow}>Note to the maker <small>shown on their order</small>
                      <input name="admin_note" className="input" maxLength={500} defaultValue={o.admin_note ?? ""} />
                    </label>
                    <button className="btn btn-primary btn-sm">Save</button>
                  </form>

                  <ul className={styles.items}>
                    {items.map((i) => (
                      <li key={i.directory_id} data-status={i.status}>
                        <form action={updateDirectoryOrderItem}>
                          <input type="hidden" name="order_id" value={o.id} />
                          <input type="hidden" name="directory_id" value={i.directory_id} />
                          <a href={i.directories?.url} target="_blank" rel="noopener noreferrer nofollow" className={styles.itemName}>{i.directories?.name ?? "Removed"} <Icon name="external" size={11} /></a>
                          <select name="status" className="input" defaultValue={i.status} aria-label="Status">
                            {ITEM_STATUSES.map((s) => <option key={s} value={s}>{ITEM_LABEL[s]}</option>)}
                          </select>
                          <input name="listing_url" type="url" className="input" placeholder="https:// listing link" pattern="https://.*" maxLength={500} defaultValue={i.listing_url ?? ""} aria-label="Listing link" />
                          <button className="btn btn-ghost btn-sm">Save</button>
                        </form>
                      </li>
                    ))}
                  </ul>

                  {o.directory_order_tasks.length > 0 && (
                    <ul className={styles.items}>
                      {o.directory_order_tasks.map((t) => (
                        <li key={t.id} data-status={t.status === "done" ? "live" : t.status === "in_progress" ? "submitted" : t.status}>
                          <form action={updateDirectoryOrderTask} className={styles.taskForm}>
                            <input type="hidden" name="id" value={t.id} />
                            <input type="hidden" name="order_id" value={o.id} />
                            <span className={styles.kind}>{KIND_LABEL[t.kind]}</span>
                            <input name="label" className="input" required maxLength={80} defaultValue={t.label} aria-label="What" />
                            <select name="status" className="input" defaultValue={t.status} aria-label="Status">
                              {TASK_STATUSES.map((s) => <option key={s} value={s}>{TASK_LABEL[s]}</option>)}
                            </select>
                            <input name="result_url" type="url" className="input" placeholder="https:// profile or link page" pattern="https://.*" maxLength={500} defaultValue={t.result_url ?? ""} aria-label="Result link" />
                            <select name="link_type" className="input" defaultValue={t.link_type ?? ""} aria-label="Link type">
                              <option value="">Link: n/a</option>
                              <option value="dofollow">Dofollow</option>
                              <option value="nofollow">Nofollow</option>
                            </select>
                            <button className="btn btn-ghost btn-sm">Save</button>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                  {!v1 && (
                    <form action={addDirectoryOrderTask} className={styles.orderForm}>
                      <input type="hidden" name="order_id" value={o.id} />
                      <label>Type
                        <select name="kind" className="input">{KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select>
                      </label>
                      <label className={styles.grow}>Add a social profile or backlink
                        <input name="label" className="input" required maxLength={80} list="growth-targets" placeholder="e.g. LinkedIn company page" />
                      </label>
                      <button className="btn btn-ghost btn-sm"><Icon name="plus" size={14} />Add</button>
                    </form>
                  )}

                  <form action={addDirectoryOrderItem} className={styles.orderForm}>
                    <input type="hidden" name="order_id" value={o.id} />
                    <label className={styles.grow}>Add a directory
                      <select name="directory_id" className="input" required defaultValue="">
                        <option value="" disabled>Pick one…</option>
                        {directories.filter((d) => !inOrder.has(d.id)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </label>
                    <button className="btn btn-ghost btn-sm"><Icon name="plus" size={14} />Add</button>
                  </form>
                </details>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
