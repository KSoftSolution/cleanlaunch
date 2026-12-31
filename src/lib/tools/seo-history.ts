import type { SeoReport } from "./checks";

/** The result of the last check of a site, kept in this browser only, so a new check can say what your changes did. */

const KEY = "cl:seo-last:v1";
const MAX_SITES = 10;

type Card = { name: string; passed: number; total: number };
export type Snapshot = { at: string; score: number; cards: Record<string, Card> };
export type Change = { since: string; from: number; to: number; better: string[]; worse: string[] };

/** Only what the server sends for a locked report too. */
export const snapshot = (r: SeoReport): Snapshot => ({
  at: r.facts?.at ?? new Date().toISOString(),
  score: r.score,
  cards: Object.fromEntries(r.cards.map((c) => [c.id, { name: c.name, passed: c.passed, total: c.total }])),
});

export function compare(before: Snapshot, now: Snapshot): Change {
  const better: string[] = [];
  const worse: string[] = [];
  for (const [id, c] of Object.entries(now.cards)) {
    const old = Object.hasOwn(before.cards, id) ? before.cards[id] : undefined;
    if (!old) continue;
    // By what is still open: a file that is new on the site also brings new checks.
    const step = old.total - old.passed - (c.total - c.passed);
    if (step) (step > 0 ? better : worse).push(`${c.name}: ${old.passed} of ${old.total} → ${c.passed} of ${c.total} checks passed`);
  }
  return { since: before.at, from: before.score, to: now.score, better, worse };
}

const isCard = (c: unknown): c is Card => typeof c === "object" && c !== null && typeof (c as Card).name === "string" && typeof (c as Card).passed === "number" && typeof (c as Card).total === "number";
const isSnapshot = (s: unknown): s is Snapshot => {
  const { at, score, cards } = (s ?? {}) as Partial<Snapshot>;
  return typeof at === "string" && !Number.isNaN(Date.parse(at)) && typeof score === "number" && typeof cards === "object" && cards !== null && Object.values(cards).every(isCard);
};

function readAll(): Record<string, unknown> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return typeof all === "object" && all !== null && !Array.isArray(all) ? (all as Record<string, unknown>) : {};
  } catch {
    return {}; // private mode, or a broken value
  }
}

/** `page`: which report of which page, as scores of different pages can't be compared. */
export function loadLast(page: string): Snapshot | undefined {
  const all = readAll();
  const last = Object.hasOwn(all, page) ? all[page] : undefined;
  return isSnapshot(last) ? last : undefined;
}

export function saveLast(page: string, now: Snapshot): void {
  const others = Object.entries(readAll()).filter(([k]) => k !== page).slice(-(MAX_SITES - 1));
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...others, [page, now]])));
  } catch {
    // no storage: the next visit has nothing to compare with
  }
}
