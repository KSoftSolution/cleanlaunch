"use client";

import Link from "next/link";
import { useDeferredValue, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { seedOf } from "@/components/astro-avatar";
import { MakerAvatar, MakerLinks } from "@/components/maker-avatar";
import { ProductLogo } from "@/components/product-logo";
import type { Founder } from "@/lib/founders";
import styles from "./founders.module.css";

type View = "cards" | "list";
const KEY = "founders-view";
const STEP = 24;

// The chosen view is remembered in this browser. Without storage (private mode) it lasts for the visit.
let chosen: View | undefined;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
function readView(): View {
  if (!chosen) {
    try { chosen = localStorage.getItem(KEY) === "list" ? "list" : "cards"; } catch { chosen = "cards"; }
  }
  return chosen;
}
function setView(view: View) {
  chosen = view;
  try { localStorage.setItem(KEY, view); } catch {}
  listeners.forEach((fn) => fn());
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : word === "launch" ? "es" : "s"}`;

export function FounderBoard({ founders }: { founders: Founder[] }) {
  const view = useSyncExternalStore(subscribe, readView, () => "cards" as const);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"top" | "new" | "az">("top");
  const [shown, setShown] = useState(STEP);
  // The three most upvoted wear a medal, whatever the list is sorted by.
  const medals = useMemo(() => new Map(founders.slice(0, 3).filter((f) => f.upvotes > 0).map((f, i) => [f.username, i + 1])), [founders]);
  const q = useDeferredValue(query.trim().toLowerCase());

  const list = useMemo(() => {
    const found = q ? founders.filter((f) => [f.name, f.username, f.headline, f.location, ...f.launches.map((l) => l.name)].join(" ").toLowerCase().includes(q)) : founders;
    if (sort === "top") return found; // the order they came in
    return [...found].sort((a, b) => (sort === "az" ? a.name.localeCompare(b.name) : b.latest.localeCompare(a.latest)));
  }, [founders, q, sort]);

  // Each card is as tall as what its founder filled in, and goes into the shortest column so far, so no space is left
  // between cards. The grid has 1px rows; without this script it is a plain grid.
  const grid = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const ul = grid.current;
    if (!ul || view !== "cards") return;
    const cards = [...ul.children] as HTMLElement[];
    const clear = () => cards.forEach((c) => { c.style.gridArea = ""; });
    const pack = () => {
      clear(); // placed cards would keep a column alive that no longer fits
      const css = getComputedStyle(ul);
      const gap = parseFloat(css.columnGap) || 0;
      const columns = css.gridTemplateColumns.split(" ").map(() => 0);
      const spans = cards.map((c) => Math.ceil(c.offsetHeight + gap));
      cards.forEach((c, i) => {
        const shortest = Math.min(...columns);
        const col = columns.findIndex((h) => h <= shortest + 100); // nearly equal: leftmost, so the ranking reads left to right
        c.style.gridArea = `${columns[col] + 1} / ${col + 1} / span ${spans[i]}`;
        columns[col] += spans[i];
      });
    };
    ul.dataset.packed = "";
    pack();
    const sizes = new ResizeObserver(pack);
    [ul, ...cards].forEach((el) => sizes.observe(el));
    return () => {
      sizes.disconnect();
      delete ul.dataset.packed;
      clear();
    };
  }, [view, list, shown]);

  return (
    <section className={styles.board} aria-label="All founders">
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <Icon name="search" size={16} />
          <span className="sr-only">Search founders</span>
          <input type="search" value={query} maxLength={80} onChange={(e) => { setQuery(e.target.value); setShown(STEP); }} placeholder="Name, product or city" />
        </label>
        <select aria-label="Sort" value={sort} onChange={(e) => { setSort(e.target.value as typeof sort); setShown(STEP); }}>
          <option value="top">Most upvoted</option>
          <option value="new">Latest launch</option>
          <option value="az">Name A–Z</option>
        </select>
        <div className={styles.views} role="group" aria-label="View">
          <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")}><Icon name="grid" size={16} />Cards</button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}><Icon name="rows" size={16} />List</button>
        </div>
      </div>
      <p className={styles.count} role="status">{count(list.length, "founder")}</p>

      {list.length === 0 ? (
        <div className={styles.empty}><p>No founder matches “{query.trim()}”.</p><button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuery("")}>Clear search</button></div>
      ) : (
        <ul ref={grid} className={styles.founders} data-view={view}>
          {list.slice(0, shown).map((f) => <Card key={f.username} f={f} medal={medals.get(f.username)} />)}
        </ul>
      )}
      {list.length > shown && <button type="button" className={`btn btn-ghost ${styles.more}`} onClick={() => setShown(shown + STEP)}>Show more</button>}
    </section>
  );
}

/** One markup for both views; the stylesheet lays it out. The whole card opens the founder, the logos open their product. */
function Card({ f, medal }: { f: Founder; medal?: number }) {
  const rest = f.launches.length - 3;
  return (
    <li style={{ "--hue": 195 + (seedOf(f.name) % 135) } as CSSProperties}>
      <div className={styles.face}>
        <MakerAvatar name={f.name} src={f.avatar} size={72} />
        {medal && <b data-medal={medal} title={`Number ${medal} by upvotes`}><span className="sr-only">Number </span>{medal}</b>}
      </div>
      <div className={`${styles.who} ugc`}>
        <h2><Link href={`/u/${f.username}`}>{f.name}</Link></h2>
        {f.headline && <p>{f.headline}</p>}
        {f.location && <small><Icon name="globe" size={12} />{f.location}</small>}
        <MakerLinks p={f.links} compact={f.name} className={styles.social} />
      </div>
      <ul className={styles.products} aria-label={`Launched by ${f.name}`}>
        {f.launches.slice(0, 3).map((l) => <li key={l.slug}><Link href={`/p/${l.slug}`} title={l.name}><ProductLogo name={l.name} src={l.logo} size={24} /><span className="ugc">{l.name}</span></Link></li>)}
        {rest > 0 && <li className={styles.rest}>+{rest}</li>}
      </ul>
      <p className={styles.stats}><span>{count(f.launches.length, "launch")}</span><span>{count(f.upvotes, "upvote")}</span></p>
    </li>
  );
}
