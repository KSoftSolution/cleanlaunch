"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TextField } from "./text-field";
import styles from "./tools.module.css";

const BOTS = [
  ["Googlebot", "Google Search"],
  ["Bingbot", "Bing Search"],
  ["OAI-SearchBot", "ChatGPT search"],
  ["ChatGPT-User", "ChatGPT browsing for a user"],
  ["GPTBot", "OpenAI model training"],
  ["Claude-SearchBot", "Claude search"],
  ["Claude-User", "Claude browsing for a user"],
  ["ClaudeBot", "Anthropic model training"],
  ["PerplexityBot", "Perplexity search"],
  ["Google-Extended", "Google AI training"],
  ["CCBot", "Common Crawl dataset"],
] as const;

type Rule = { allow: boolean; pattern: string };
type Group = { agents: string[]; rules: Rule[] };

function parse(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let afterAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    if (key === "user-agent") {
      if (!current || !afterAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      afterAgent = true;
    } else {
      if (current && (key === "allow" || key === "disallow")) current.rules.push({ allow: key === "allow", pattern: value });
      afterAgent = false;
    }
  }
  return groups;
}

function matches(pattern: string, path: string) {
  const anchored = pattern.endsWith("$");
  const body = (anchored ? pattern.slice(0, -1) : pattern).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${body}${anchored ? "$" : ""}`).test(path);
}

function check(groups: Group[], bot: string, path: string) {
  const name = bot.toLowerCase();
  const best = groups.flatMap((g) => g.agents).filter((a) => a !== "*" && name.includes(a)).sort((a, b) => b.length - a.length)[0];
  const picked = groups.filter((g) => g.agents.includes(best ?? "*"));
  const rules = picked.flatMap((g) => g.rules).filter((r) => r.pattern && matches(r.pattern, path));
  const win = rules.sort((a, b) => b.pattern.length - a.pattern.length || Number(b.allow) - Number(a.allow))[0];
  return { allowed: win ? win.allow : true, rule: win, group: best ?? (picked.length ? "*" : null) };
}

export default function RobotsTxtTester() {
  const [text, setText] = useState("User-agent: *\nDisallow: /admin\n\nUser-agent: GPTBot\nDisallow: /");
  const [page, setPage] = useState("/");
  let path = page.trim() || "/";
  try {
    const u = new URL(path, "https://example.com");
    path = u.pathname + u.search;
  } catch {
    /* keep what was typed */
  }
  const groups = parse(text);

  return (
    <>
      <div className={`panel ${styles.form}`}>
        <TextField label="Your robots.txt" value={text} onChange={setText} rows={10} hint="Open yourproduct.com/robots.txt and paste what you see." />
        <TextField label="Page to test" value={page} onChange={setPage} placeholder="/pricing" hint="A path like /pricing, or a full address." />
      </div>
      <section className={`panel ${styles.limits}`} aria-label="Crawler results">
        <h2>Who can read {path}</h2>
        {!text.trim() && <p className="muted">An empty robots.txt allows every crawler.</p>}
        <ul>
          {BOTS.map(([bot, purpose]) => {
            const r = check(groups, bot, path);
            return (
              <li key={bot} data-status={r.allowed ? "pass" : "fail"}>
                <Icon name={r.allowed ? "checkCircle" : "xCircle"} size={18} label={r.allowed ? "Allowed" : "Blocked"} />
                <span><strong>{bot}</strong> <small>{purpose}</small></span>
                <small>{r.allowed ? "Allowed" : `Blocked by ${r.rule?.pattern}`}</small>
              </li>
            );
          })}
        </ul>
        <p className={styles.note}>Robots.txt is a request, not a lock. Well-behaved crawlers follow it. Protect private pages with a login.</p>
      </section>
    </>
  );
}
