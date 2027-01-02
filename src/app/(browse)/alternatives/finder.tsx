"use client";

import { useDeferredValue, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { PendingBar } from "@/components/pending-bar";
import { ALT_GROUPS, paidLogo, projectLogo, type AltGroup } from "@/lib/alternatives-groups";
import styles from "./alternatives.module.css";

export type ToolCard = { slug: string; name: string; group: AltGroup; what: string; projects: { key: string; name: string }[] };

/** Search works both ways: by the tool you pay for, or by the open source project. */
export function Finder({ tools }: { tools: ToolCard[] }) {
  const [group, setGroup] = useState<AltGroup | "all">("all");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const match = (t: ToolCard) => !q || [t.name, t.what, ...t.projects.map((p) => p.name)].some((x) => x.toLowerCase().includes(q));
  const found = tools.filter(match);
  const shown = found.filter((t) => group === "all" || t.group === group);

  return (
    <section className={styles.board} aria-labelledby="alt-list">
      <h2 id="alt-list" className="sr-only">Paid tools</h2>
      <label className={styles.search}>
        <Icon name="search" size={18} />
        <span className="sr-only">Search tools</span>
        <input name="tool" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="What do you pay for? Try Notion" autoComplete="off" />
      </label>
      <div className={styles.chips} role="group" aria-label="Filter by type">
        {([["all", "All"], ...Object.entries(ALT_GROUPS)] as [AltGroup | "all", string][]).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)}>
            {label} <small>{key === "all" ? found.length : found.filter((t) => t.group === key).length}</small>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{shown.length} tools</p>
      {shown.length ? (
        <ul className={styles.grid}>
          {shown.map((t) => (
            <li key={t.slug}>
              <Link href={`/alternatives/${t.slug}`} prefetch={false} className={styles.card}>
                <span className={styles.logo}><Image src={paidLogo(t.slug)} alt="" width={32} height={32} unoptimized /></span>
                <strong>{t.name}</strong>
                <small>{t.what[0].toUpperCase() + t.what.slice(1)}</small>
                <span className={styles.faces}>
                  {t.projects.slice(0, 4).map((p) => <Image key={p.key} src={projectLogo(p.key)} alt="" width={26} height={26} unoptimized />)}
                  <span>{t.projects.length} {t.projects.length === 1 ? "alternative" : "alternatives"}</span>
                  <Icon name="arrowRight" size={15} />
                </span>
                <PendingBar />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <h3>Nothing found</h3>
          <p>Try another name, or show every type.</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setQuery(""); setGroup("all"); }}>Show all tools</button>
        </div>
      )}
    </section>
  );
}
