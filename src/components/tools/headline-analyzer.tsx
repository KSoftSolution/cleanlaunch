"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import styles from "./tools.module.css";

const ACTION = /\b(get|save|launch|build|grow|learn|fix|stop|start|find|make|win|cut|boost|send|track|turn|write|ship|create|try|see)\b/i;

function analyse(h: string) {
  const words = h.trim().split(/\s+/).filter(Boolean);
  return [
    { label: "Fits a search title (30 to 60 characters)", ok: h.length >= 30 && h.length <= 60, tip: h.length < 30 ? "Add what it does or who it is for." : "Cut it, or search engines will shorten it." },
    { label: "Between 6 and 12 words", ok: words.length >= 6 && words.length <= 12, tip: "Short enough to read in one glance, long enough to say something." },
    { label: "Speaks to the reader (you, your)", ok: /\b(you|your|you're|yours)\b/i.test(h), tip: "Talk about their problem, not your product." },
    { label: "Promises something concrete (a verb or a number)", ok: ACTION.test(h) || /\d/.test(h), tip: "Use a verb like get, save or send, or add a real number." },
    { label: "Has a number", ok: /\d/.test(h), tip: "Specific numbers, like 10 minutes, are easier to believe." },
    { label: "No shouting (no ALL CAPS words, no !)", ok: !/\b[A-Z]{4,}\b/.test(h) && !h.includes("!"), tip: "Calm headlines feel more trustworthy." },
  ].map((c) => ({ ...c, ok: h.trim() ? c.ok : null }));
}

export default function HeadlineAnalyzer() {
  const [h, setH] = useState("");
  const checks = useMemo(() => analyse(h), [h]);
  const done = h.trim().length > 0;
  const passed = checks.filter((c) => c.ok).length;

  return (
    <>
      <div className={`panel ${styles.form}`}>
        <TextField label="Your headline or tagline" value={h} onChange={setH} placeholder="Send invoices in a minute and get paid 2x faster" ideal={60} />
      </div>
      <section className={`panel ${styles.limits}`} aria-label="Headline checks">
        <h2>{done ? `${passed} of ${checks.length} checks passed` : "What makes a headline work"}</h2>
        <ul>
          {checks.map((c) => (
            <li key={c.label} data-status={c.ok === null ? undefined : c.ok ? "pass" : "fail"} style={{ alignItems: "flex-start" }}>
              <Icon name={c.ok === false ? "xCircle" : "checkCircle"} size={18} />
              <span>{c.label}{c.ok === false && <small style={{ display: "block" }}>{c.tip}</small>}</span>
            </li>
          ))}
        </ul>
        <p className={styles.note}>These are rules of thumb that fit most product headlines. They cannot tell you if your idea is good.</p>
      </section>
    </>
  );
}
