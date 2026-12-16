"use client";

import { useState } from "react";
import { toWebUrl } from "@/lib/tools/checks";
import { Output } from "./output";
import { TextField } from "./text-field";
import styles from "./tools.module.css";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export default function SitemapGenerator() {
  const [site, setSite] = useState("");
  const [pages, setPages] = useState("/\n/pricing\n/about");
  const [withDate, setWithDate] = useState(true);

  const base = toWebUrl(site);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...new Set(
      pages
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => (l.startsWith("/") ? (base ? new URL(l, base).toString() : "") : (toWebUrl(l)?.toString() ?? "")))
        .filter(Boolean),
    ),
  ].slice(0, 50000);

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url>\n    <loc>${esc(u)}</loc>${withDate ? `\n    <lastmod>${today}</lastmod>` : ""}\n  </url>`),
    "</urlset>",
  ].join("\n");

  return (
    <>
      <div className={`panel ${styles.form}`}>
        <TextField label="Site address" value={site} onChange={setSite} placeholder="https://yourproduct.com" inputMode="url" hint="Used for paths that start with a slash." />
        <TextField label="Pages" value={pages} onChange={setPages} rows={8} hint="One per line. Write /pricing or a full https:// address." />
        <div className="field">
          <label style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", fontWeight: 400 }}>
            <input type="checkbox" checked={withDate} onChange={(e) => setWithDate(e.target.checked)} style={{ width: 18, height: 18, accentColor: "var(--brand)" }} />
            Add today&rsquo;s date as the last change
          </label>
        </div>
      </div>
      {urls.length ? (
        <Output title={`sitemap.xml (${urls.length} ${urls.length === 1 ? "page" : "pages"})`} fileName="sitemap.xml" text={xml} />
      ) : (
        <p className={`panel ${styles.empty}`}>Add a site address and at least one page to get your sitemap.</p>
      )}
    </>
  );
}
