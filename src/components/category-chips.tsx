import Link from "next/link";
import type { CategoryWithCount } from "@/lib/home";
import styles from "./category-chips.module.css";

/** Categories with launches first; the empty ones wait behind "More categories", so the row stays short. */
export function CategoryChips({ categories, active, all, counts }: { categories: CategoryWithCount[]; active?: string; all?: boolean; counts?: boolean }) {
  const chip = (c: CategoryWithCount) => (
    <Link key={c.id} href={`/launches/${c.slug}`} className="chip" aria-current={c.slug === active ? "page" : undefined}>
      {c.name}{counts && c.count > 0 && <span className="muted"> {c.count}</span>}
    </Link>
  );
  const shown = categories.filter((c) => c.count > 0 || c.slug === active);
  const rest = categories.filter((c) => !shown.includes(c));
  return (
    <div className="chip-row">
      {all && <Link href="/launches" className="chip" aria-current={!active ? "page" : undefined}>All</Link>}
      {shown.map(chip)}
      {rest.length > 0 && (
        <details className={styles.more}>
          <summary className="chip">More categories</summary>
          <div className="chip-row">{rest.map(chip)}</div>
        </details>
      )}
    </div>
  );
}
