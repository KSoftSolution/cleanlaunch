"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DaySky } from "@/components/day-sky";
import { Icon } from "@/components/icon";
import { useViewer } from "@/components/viewer";
import { creditsFor, entryStage, nextOffer, offerFor, PROGRAM_GROUPS, PROGRAMS, STAGES, type Program, type ProgramGroup, type Stage } from "@/lib/programs-data";
import { setStatus, syncAccount, useProgramState, type Status } from "./store";
import { Tank } from "./tank";
import styles from "./programs.module.css";

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const STATUS_LABEL: Record<Status, string> = { opened: "Looked at it", applied: "Applied", approved: "Got it", rejected: "Said no" };
type View = "all" | "mine" | ProgramGroup;
const NEEDS: Record<Stage, string> = { open: "Apply directly", raised: "Needs funding", partner: "Needs a partner" };

/** Pick where the startup is today: the tank, the amounts and the list all follow. */
export function Programs() {
  const viewer = useViewer();
  const { status, userId, error } = useProgramState();
  const [stage, setStage] = useState<Stage>("open");
  const [view, setView] = useState<View>("all");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());

  useEffect(() => {
    if (viewer.ready) void syncAccount(viewer.authed ? viewer.id : null);
  }, [viewer.ready, viewer.authed, viewer.id]);

  const total = creditsFor(stage);
  const ready = PROGRAMS.filter((p) => p.group !== "funding" && offerFor(p, stage) && !p.closed).length;
  const mine = PROGRAMS.filter((p) => status[p.slug]);
  const count = (s: Status) => mine.filter((p) => status[p.slug] === s).length;

  const { now, funding, later } = useMemo(() => {
    const list = PROGRAMS.filter((p) =>
      (view === "all" || (view === "mine" ? status[p.slug] : p.group === view)) &&
      (!q || `${p.name} ${p.what} ${p.who} ${PROGRAM_GROUPS[p.group]}`.toLowerCase().includes(q)));
    const can = (p: Program) => offerFor(p, stage) && !p.closed;
    return { now: list.filter((p) => can(p) && p.group !== "funding"), funding: list.filter((p) => can(p) && p.group === "funding"), later: list.filter((p) => !can(p)) };
  }, [view, q, stage, status]);
  const clear = () => { setQuery(""); setView("all"); };
  const card = (p: Program) => <Card key={p.slug} p={p} stage={stage} status={status[p.slug]} />;

  return (
    <>
      <header className={styles.hero}>
        <DaySky />
        <div className={styles.heroText}>
          <h1>Free credits and funding for your startup</h1>
          <p>AWS, NVIDIA, Google and {PROGRAMS.length - 3} more give startups free credits, tools or money. See what you can ask for today.</p>
          <fieldset className={styles.stages}>
            <legend>Where is your startup now?</legend>
            {(Object.keys(STAGES) as Stage[]).map((s) => (
              <label key={s}>
                <input type="radio" name="stage" value={s} checked={stage === s} onChange={() => setStage(s)} />
                <span><strong>{STAGES[s].label}</strong><small>{STAGES[s].hint}</small></span>
              </label>
            ))}
          </fieldset>
        </div>
        <figure className={styles.tankWrap}>
          <Tank level={{ open: 0.42, raised: 0.68, partner: 0.94 }[stage]} />
          <figcaption aria-live="polite">
            <strong>{money(total)}</strong>
            <span>in credits, plus free plans, from {ready} programs if they all say yes</span>
          </figcaption>
        </figure>
      </header>

      {mine.length > 0 && (
        <section className={styles.log} aria-label="Your applications">
          <dl>
            <div><dt>Applied</dt><dd>{count("applied")}</dd></div>
            <div data-tone="good"><dt>Got it</dt><dd>{count("approved")}</dd></div>
            <div><dt>Said no</dt><dd>{count("rejected")}</dd></div>
            <div><dt>Looked at</dt><dd>{count("opened")}</dd></div>
          </dl>
          <p>{userId ? "Saved in your account." : "Saved in this browser only."}</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView(view === "mine" ? "all" : "mine")}>{view === "mine" ? "Show all programs" : "Show my list"}</button>
        </section>
      )}
      {error && <p className="notice" role="alert">{error}</p>}

      <section className={styles.board} aria-labelledby="list-title">
        <div className={styles.tools}>
          <label className={styles.search}>
            <Icon name="search" size={16} />
            <span className="sr-only">Search programs</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a company or a need, like GPU" maxLength={60} />
          </label>
          <div className={styles.chips} role="group" aria-label="Type of program">
            <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")}>All <small>{PROGRAMS.length}</small></button>
            {(Object.keys(PROGRAM_GROUPS) as ProgramGroup[]).map((g) => (
              <button key={g} type="button" aria-pressed={view === g} onClick={() => setView(g)}>{PROGRAM_GROUPS[g]} <small>{PROGRAMS.filter((p) => p.group === g).length}</small></button>
            ))}
            {mine.length > 0 && <button type="button" aria-pressed={view === "mine"} onClick={() => setView("mine")}>My list <small>{mine.length}</small></button>}
          </div>
        </div>

        <h2 id="list-title" className="sr-only">Startup programs</h2>
        {/* A new filter starts every list from its first cards again. */}
        <List key={`now-${view}-${q}`} title="Credits and tools you can ask for now" first={24} all={view === "mine"} cards={now.map(card)} />
        <List key={`funding-${view}-${q}`} title="Funding and grants" first={8} all={view !== "all"} cards={funding.map(card)} />
        <List key={`later-${view}-${q}`} title="For later" first={8} all={view === "mine"} cards={later.map(card)} />
        {now.length + funding.length + later.length === 0 && (
          <div className={styles.empty}>
            <h3>No program matches that</h3>
            <p>Try a shorter word, or look through the full list.</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>Show all programs</button>
          </div>
        )}
      </section>
    </>
  );
}

/** Shows the first cards. The rest stay in the page for search engines, but the browser skips drawing them and loading their logos. */
function List({ title, cards, first, all }: { title: string; cards: ReactNode[]; first: number; all: boolean }) {
  const [open, setOpen] = useState(all);
  const [target, setTarget] = useState("");
  const box = useRef<HTMLDivElement>(null);
  // A link to one card (#aws) must find it, even when it is further down.
  useEffect(() => {
    const show = () => {
      const id = location.hash.slice(1);
      if (!id || !box.current?.contains(document.getElementById(id))) return;
      setOpen(true);
      setTarget(id);
    };
    show();
    addEventListener("hashchange", show);
    return () => removeEventListener("hashchange", show);
  }, []);
  // Only once the hidden cards are drawn: before that there is no place to scroll to.
  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ behavior: "instant" });
  }, [target]);
  if (cards.length === 0) return null;
  const more = open ? 0 : cards.length - first;
  return (
    <div ref={box} className={styles.list}>
      <h3 className={styles.listTitle}>{title} <span>{cards.length}</span></h3>
      <ul className={styles.grid} data-first={more > 0 ? first : undefined}>{cards}</ul>
      {more > 0 && <button type="button" className={`btn btn-ghost btn-sm ${styles.more}`} onClick={() => setOpen(true)}>Show {more} more<span className="sr-only"> in {title}</span></button>}
    </div>
  );
}

function Card({ p, stage, status }: { p: Program; stage: Stage; status?: Status }) {
  const offer = offerFor(p, stage);
  // The label belongs to the amount shown: AWS gives $5,000 directly, but $200,000 only through a partner.
  const entry = (offer && (Object.keys(STAGES) as Stage[]).find((s) => p.offers[s] === offer)) || entryStage(p);
  const open = offer && !p.closed;
  const next = nextOffer(p, stage);
  return (
    <li className={styles.card} id={p.slug} data-later={open ? undefined : ""} data-status={status} style={{ "--co": p.color } as React.CSSProperties}>
      <div className={styles.top}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the same 2 KB file as the logo, as a soft backdrop */}
        <img className={styles.ghost} src={`/programs/${p.slug}.webp`} alt="" width={120} height={120} loading="lazy" decoding="async" />
        <div className={styles.cardHead}>
          <span className={styles.logo}>
            {/* eslint-disable-next-line @next/next/no-img-element -- 2 KB static file, already the right size */}
            <img src={`/programs/${p.slug}.webp`} alt="" width={34} height={34} loading="lazy" decoding="async" />
          </span>
          <h4>{p.name}</h4>
        </div>
        <p className={styles.offer}>{(offer ?? p.offers[entry]!).text}</p>
        <p>{p.gist}</p>
      </div>
      <div className={styles.stub}>
        <ul className={styles.facts} aria-label="Main rules">
          <li data-need={p.closed ? "closed" : entry}>{p.closed ?? NEEDS[entry]}</li>
          {p.facts.filter((f) => !/partner/i.test(f) || entry !== "partner").map((f) => <li key={f}>{f}</li>)}
        </ul>
        {next && <p className={styles.next}><Icon name="arrowRight" size={14} /><span><b>{next.offer.text}</b> {next.stage === "raised" ? "once you raise money" : "with a partner"}</span></p>}
        <details className={styles.rules} name="program-rules">
          <summary>Full rules<span className="sr-only"> for {p.name}</span></summary>
          <div>
            <p>{p.what}</p>
            <p><b>Who can apply:</b> {p.who}</p>
          </div>
        </details>
        <div className={styles.foot}>
          <a
            href={`/go/program/${p.slug}`} target="_blank" rel="noopener nofollow"
            className={`btn btn-sm ${open ? "btn-primary" : "btn-ghost"}`}
            onClick={() => { if (!status) void setStatus(p.slug, "opened"); }}
          >
            {open ? "Apply" : "Visit page"}<span className="sr-only"> on the {p.name} site (new tab)</span> <Icon name="external" size={14} />
          </a>
          <label className={styles.track} data-on={status ? "" : undefined}>
            <span className="sr-only">Your status with {p.name}</span>
            <Icon name={status === "approved" ? "checkCircle" : status ? "check" : "plus"} size={15} />
            <select value={status ?? ""} onChange={(e) => void setStatus(p.slug, (e.target.value || null) as Status | null)}>
              <option value="">{status ? "Remove from my list" : "Track"}</option>
              {(Object.keys(STATUS_LABEL) as Status[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </label>
        </div>
      </div>
    </li>
  );
}
