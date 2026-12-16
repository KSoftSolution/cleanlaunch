"use client";

import { useState } from "react";
import { toWebUrl } from "@/lib/tools/checks";
import { Output } from "./output";
import { TextField } from "./text-field";
import styles from "./tools.module.css";

const slugify = (s: string, max = 60) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");

const TRACKING = /^(utm_.+|fbclid|gclid|dclid|msclkid|mc_cid|mc_eid|igshid|ref|ref_src|_hsenc|_hsmi|yclid|twclid)$/i;

export default function SlugCleaner() {
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const slug = slugify(title);

  const url = toWebUrl(link);
  let cleaned = "";
  let removed: string[] = [];
  if (url) {
    const copy = new URL(url.toString());
    removed = [...copy.searchParams.keys()].filter((k) => TRACKING.test(k));
    removed.forEach((k) => copy.searchParams.delete(k));
    copy.hash = "";
    cleaned = copy.toString().replace(/\?$/, "");
  }

  return (
    <>
      <div className={`panel ${styles.form}`}>
        <TextField label="Page title" value={title} onChange={setTitle} placeholder="How we cut invoice chasing from 3 hours to 10 minutes" hint="Short slugs of 3 to 5 words usually work best." />
      </div>
      {slug ? <Output title={`URL slug (${slug.length} characters)`} text={slug} /> : <p className={`panel ${styles.empty}`}>Type a title to get a clean slug.</p>}

      <div className={`panel ${styles.form}`}>
        <TextField label="Link with tracking tags" value={link} onChange={setLink} placeholder="https://yourproduct.com/pricing?utm_source=x&utm_medium=social" inputMode="url" />
      </div>
      {cleaned ? (
        <>
          <Output title="Clean link" text={cleaned} />
          <p className={styles.note}>{removed.length ? `Removed ${removed.length} tracking ${removed.length === 1 ? "tag" : "tags"}: ${removed.join(", ")}.` : "No tracking tags found."}</p>
        </>
      ) : (
        <p className={`panel ${styles.empty}`}>Paste a link to remove tracking tags like utm_source and fbclid.</p>
      )}
    </>
  );
}
