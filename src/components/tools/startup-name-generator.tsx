"use client";

import { useMemo, useState } from "react";
import { TextField } from "./text-field";
import styles from "./tools.module.css";

const VIBES = {
  any: { label: "Any", suffix: ["ly", "ify", "hq", "kit", "base", "flow", "pad", "hub", "lab", "loop", "nest", "spark", "ship", "wise"], prefix: ["get", "try", "use", "go", "my"] },
  tech: { label: "Techy", suffix: ["kit", "base", "stack", "ops", "bit", "node", "dev", "api", "hub", "lab"], prefix: ["use", "dev", "open", "meta"] },
  friendly: { label: "Friendly", suffix: ["ly", "ful", "pal", "nest", "joy", "buddy", "pop", "bee"], prefix: ["hey", "my", "hello", "go"] },
  bold: { label: "Bold", suffix: ["ify", "wise", "spark", "forge", "peak", "rocket", "mint", "zen"], prefix: ["get", "go", "super", "true"] },
} as const;
type Vibe = keyof typeof VIBES;

function names(raw: string, vibe: Vibe) {
  const words = raw.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  if (!words.length) return [];
  const base = words[0];
  const short = base.length > 5 ? base.slice(0, 4) : base;
  const noVowel = base.replace(/e$/, "");
  const { suffix, prefix } = VIBES[vibe];
  const out = new Set<string>();
  for (const s of suffix) {
    out.add(base + s);
    out.add((/[aeiou]$/.test(base) && /^[aeiou]/.test(s) ? noVowel : short) + s);
    if (words[1]) out.add(words[1] + s);
  }
  for (const p of prefix) out.add(p + base);
  if (words[1]) { out.add(base + words[1]); out.add(words[1] + base); }
  out.add(base.replace(/er$/, "r"));
  return [...out].filter((n) => n.length >= 4 && n.length <= 14).sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, 30);
}

export default function StartupNameGenerator() {
  const [word, setWord] = useState("");
  const [vibe, setVibe] = useState<Vibe>("any");
  const list = useMemo(() => names(word, vibe), [word, vibe]);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <>
      <div className={`panel ${styles.form}`}>
        <TextField label="What does it do? One or two words" value={word} onChange={setWord} placeholder="invoice" hint="Use a word people would search for, like invoice, habit or recipe." />
        <div className="field">
          <span className={styles.legend} id="name-vibe">Feel</span>
          <div className="chip-row" role="group" aria-labelledby="name-vibe">
            {(Object.keys(VIBES) as Vibe[]).map((v) => <button key={v} type="button" className={`chip ${styles.chip}`} aria-pressed={vibe === v} onClick={() => setVibe(v)}>{VIBES[v].label}</button>)}
          </div>
        </div>
      </div>
      {list.length ? (
        <section className={`panel ${styles.form}`} aria-label="Name ideas">
          <h2 style={{ fontSize: "var(--text-base)", fontWeight: 800 }}>{list.length} ideas</h2>
          <div className="chip-row">{list.map((n) => <span key={n} className="badge">{cap(n)}</span>)}</div>
          <p className={styles.note}>These are ideas, not checked names. Before you pick one, search for it, check that the domain and social handles are free, and look for an existing trademark.</p>
        </section>
      ) : (
        <p className={`panel ${styles.empty}`}>Type a word to get name ideas.</p>
      )}
    </>
  );
}
