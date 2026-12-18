import type { Metadata } from "next";
import Link from "next/link";
import { deleteDirectory, setDirectoryActive } from "@/app/admin/actions";
import { Icon } from "@/components/icon";
import { getAdminDirectories, requireAdmin } from "@/lib/admin";
import { COST_LABEL, DIRECTORY_GROUPS } from "@/lib/directories";
import { ConfirmButton } from "./confirm-button";
import { DirectoryForm } from "./directory-form";
import consoleStyles from "@/components/console.module.css";
import styles from "./directories.module.css";

// Per-visitor page (session): rendered per request, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Directories" };

export default async function AdminDirectoriesPage() {
  await requireAdmin("/admin/directories");
  const { rows, missing } = await getAdminDirectories();
  const active = rows.filter((r) => r.is_active).length;
  const tracked = rows.reduce((n, r) => n + r.submissions, 0);

  return (
    <>
      <div className={consoleStyles.head}>
        <div>
          <h1>Directories</h1>
          <p>{rows.length} directories, {active} shown on the site. Makers have marked {tracked} submissions.</p>
        </div>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <Link href="/admin/directories/orders" className="btn btn-primary btn-sm"><Icon name="wallet" size={14} />Submission orders</Link>
          <Link href="/directories" className="btn btn-ghost btn-sm" target="_blank">View public page</Link>
        </div>
      </div>

      {missing && <p className="notice" role="alert">Run migration 0024 to manage directories here.</p>}

      <details className={`panel ${styles.add}`}>
        <summary><Icon name="plus" size={16} />Add a directory</summary>
        {/* Keyed on the count: a successful add remounts it with empty fields. */}
        <DirectoryForm key={rows.length} />
      </details>

      {rows.length > 0 && (
        <ul className={styles.list}>
          {rows.map((d) => (
            <li key={d.id} data-hidden={!d.is_active || undefined}>
              <details>
                <summary>
                  <span className={styles.code} aria-hidden="true">{d.code}</span>
                  <span className={styles.name}>
                    <strong>{d.name}</strong>
                    <small>{DIRECTORY_GROUPS[d.category]} · {COST_LABEL[d.cost]}{d.dr != null ? ` · DR ${d.dr}` : ""}</small>
                  </span>
                  <span className={styles.stat} title="Makers tracking this directory">{d.submissions}<small>makers</small></span>
                  {!d.is_active && <span className={styles.badge}>Hidden</span>}
                  <Icon name="edit" size={16} />
                </summary>
                <DirectoryForm dir={d} />
                <div className={styles.rowActions}>
                  <form action={setDirectoryActive}>
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="active" value={d.is_active ? "0" : "1"} />
                    <button className="btn btn-ghost btn-sm"><Icon name="eye" size={14} />{d.is_active ? "Hide from site" : "Show on site"}</button>
                  </form>
                  <a href={d.url} target="_blank" rel="noopener noreferrer nofollow" className="btn btn-ghost btn-sm"><Icon name="external" size={14} />Open link</a>
                  <form action={deleteDirectory}>
                    <input type="hidden" name="id" value={d.id} />
                    <ConfirmButton message={`Delete ${d.name}? ${d.submissions} makers' progress on it will be removed too.`}>
                      <Icon name="trash" size={14} />Delete
                    </ConfirmButton>
                  </form>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
