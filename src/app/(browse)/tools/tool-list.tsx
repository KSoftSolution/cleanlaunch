import Link from "next/link";
import { Icon } from "@/components/icon";
import { PendingBar } from "@/components/pending-bar";
import type { Tool } from "@/lib/tools/registry";
import styles from "./tools-page.module.css";

/** One row per tool: its name, a line of sample output, and what it does. */
export function ToolList({ tools }: { tools: readonly Tool[] }) {
  return (
    <ul className={styles.list}>
      {tools.map((t) => (
        <li key={t.slug}>
          <Link href={`/tools/${t.slug}`}>
            <Icon name={t.icon} size={20} />
            <strong>{t.name}</strong>
            <code aria-hidden="true">{t.sample}</code>
            <small>{t.summary}</small>
            <PendingBar />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The end of the countdown. */
export function LiftOff() {
  return (
    <aside className={styles.liftoff}>
      <span className={styles.when} aria-hidden="true">T−0</span>
      <div>
        <h2>Launch day</h2>
        <p>Put your product on this week&apos;s board.</p>
      </div>
      <Link href="/submit" className="btn">Launch it <Icon name="arrowRight" size={16} /></Link>
    </aside>
  );
}
