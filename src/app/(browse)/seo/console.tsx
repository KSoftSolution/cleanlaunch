"use client";

import { useContext, type CSSProperties } from "react";
import { ScanContext, type Scan } from "@/components/tools/scan-context";
import { pillStatus } from "@/components/tools/seo-file-view";
import styles from "./console.module.css";

const FILES = [["robots", "robots.txt"], ["sitemap", "sitemap.xml"], ["llms", "llms.txt"], ["schema", "schema"]] as const;
const EXAMPLE = [["ok", 100], ["ok", 100], ["warn", 45], ["bad", 0]] as const;
const TONE = { good: "ok", improve: "warn", missing: "bad", unread: "none" } as const;

/** Bars and score to draw. The report is the one shown below the banner, so this tells nobody more than they already see. */
function reading(scan: Scan) {
  if (scan.phase !== "done") {
    return scan.phase === "idle" ? ({ score: 72, tone: "ok", rows: EXAMPLE } as const) : ({ score: null, tone: "ok", rows: FILES.map(() => ["none", 0] as const) } as const);
  }
  const { score, cards } = scan.report;
  const rows = FILES.map(([id]) => {
    const card = cards.find((c) => c.id === id);
    if (!card) return ["none", 0] as const;
    const status = pillStatus(card);
    return [TONE[status], status === "missing" ? 0 : (card.score ?? (status === "good" ? 100 : 0))] as const;
  });
  return { score, tone: score >= 80 ? "ok" : score >= 50 ? "warn" : "bad", rows } as const;
}

/** The flight computer: a score and the files it has read. It stands on the address bar, like the rocket on /tools.
 * It runs one scan every 9 seconds: the dish listens, a beam reads the screen, the bars and the score fill up. CSS only.
 * After a check it shows that website instead: its own score, and how each file did. */
export function Console() {
  const s = styles;
  const scan = useContext(ScanContext);
  const { score, tone, rows } = reading(scan);
  return (
    <svg key={scan.phase === "done" ? `${scan.report.checked} ${scan.report.facts?.at}` : scan.phase} viewBox="0 0 290 250" className={s.art} data-phase={scan.phase} aria-hidden="true" focusable="false">
      {/* dish and mast */}
      <path d="M252 78V34" className={s.line} />
      <g className={s.dish}>
        <path d="M232 14a24 24 0 0 0 38 24Z" className={s.fin} /><path d="M251 26l12-14" className={s.line} /><circle cx="264" cy="11" r="4" className={s.beacon} />
        {[9, 16, 23].map((r, i) => <path key={r} d={`M264 ${11 - r}a${r} ${r} 0 0 1 ${r} ${r}`} className={s.wave} style={{ "--i": i } as CSSProperties} />)}
      </g>
      {/* stand */}
      <path d="M118 214h72l14 36H104Z" className={s.stand} /><path d="M154 214h36l14 36h-50Z" className={s.shade} />
      {/* case and screen */}
      <rect x="28" y="62" width="240" height="156" rx="18" className={s.body} /><path d="M250 62a18 18 0 0 1 18 18v120a18 18 0 0 1-18 18h-12V62Z" className={s.shade} />
      <rect x="42" y="76" width="196" height="116" rx="9" className={s.screen} />
      <circle cx="253" cy="98" r="5" className={`${s.ok} ${s.led}`} /><circle cx="253" cy="116" r="5" className={`${s.warn} ${s.led}`} /><path d="M248 150h10M248 160h10M248 170h10" className={s.line} />
      <path d="M42 205h120" className={s.stripeRail} /><path d="M42 205h120" pathLength="100" className={s.stripe} />
      {/* score */}
      <circle cx="84" cy="134" r="27" className={s.track} /><circle cx="84" cy="134" r="27" pathLength="100" className={s.arc} data-tone={tone} style={{ "--score": score ?? 25 } as CSSProperties} />
      <text x="84" y="141" textAnchor="middle" className={s.score}>{score ?? "…"}</text>
      {/* files */}
      {FILES.map(([, name], i) => (
        <g key={name} transform={`translate(126 ${92 + i * 25})`}>
          <text y="6" className={s.name}>{name}</text>
          <rect y="11" width="98" height="4" rx="2" className={s.rail} />
          <rect y="11" width={Math.max(6, 0.98 * rows[i][1])} height="4" rx="2" className={`${s.bar} ${s[rows[i][0]]}`} style={{ "--i": i } as CSSProperties} />
        </g>
      ))}
      {/* the beam, kept inside the screen */}
      <svg x="42" y="76" width="196" height="116"><g className={s.beam}><path d="M0 0h196v22H0z" className={s.glow} /><path d="M0 22h196" className={s.edge} /></g></svg>
    </svg>
  );
}
