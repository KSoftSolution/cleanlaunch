"use client";

import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import styles from "./tools.module.css";

const SIZES: [group: string, name: string, size: string, ratio: string][] = [
  ["Link previews", "Link preview (Open Graph)", "1200 × 630", "1.91:1"],
  ["Link previews", "X large link card", "1200 × 600", "2:1"],
  ["X", "Profile photo", "400 × 400", "1:1"],
  ["X", "Header", "1500 × 500", "3:1"],
  ["LinkedIn", "Post image", "1200 × 627", "1.91:1"],
  ["LinkedIn", "Profile photo", "400 × 400", "1:1"],
  ["LinkedIn", "Profile banner", "1584 × 396", "4:1"],
  ["Instagram", "Square post", "1080 × 1080", "1:1"],
  ["Instagram", "Portrait post", "1080 × 1350", "4:5"],
  ["Instagram", "Story or reel", "1080 × 1920", "9:16"],
  ["YouTube", "Video thumbnail", "1280 × 720", "16:9"],
  ["YouTube", "Channel banner", "2560 × 1440", "16:9"],
  ["Facebook", "Cover photo", "851 × 315", "2.7:1"],
  ["Product Hunt", "Gallery image", "1270 × 760", "5:3"],
  ["Product Hunt", "Thumbnail", "240 × 240", "1:1"],
  ["Icons", "Favicon", "32 × 32", "1:1"],
  ["Icons", "Apple touch icon", "180 × 180", "1:1"],
  ["Icons", "Web app icons", "192 × 192 and 512 × 512", "1:1"],
];
const GROUPS = ["All", ...new Set(SIZES.map((s) => s[0]))];

export default function SocialImageSizes() {
  const [group, setGroup] = useState("All");
  const rows = SIZES.filter((s) => group === "All" || s[0] === group);
  return (
    <>
      <div className={`panel ${styles.form}`}>
        <div className="chip-row" role="group" aria-label="Platform">
          {GROUPS.map((g) => <button key={g} type="button" className={`chip ${styles.chip}`} aria-pressed={group === g} onClick={() => setGroup(g)}>{g}</button>)}
        </div>
      </div>
      <section className={`panel ${styles.limits}`} aria-label="Image sizes">
        <ul>
          {rows.map(([g, name, size, ratio]) => (
            <li key={`${g}-${name}`}>
              <span>{g !== "All" && group === "All" ? <small>{g}</small> : null}{group === "All" && <br />}{name}</span>
              <small>{size} px · {ratio}</small>
              <CopyButton text={size.replace(/ × /g, "x")} />
            </li>
          ))}
        </ul>
        <p className={styles.note}>Sizes are the ones most guides recommend. Apps change them from time to time, so check the platform before a big launch. Use 2× the size if you want sharp images on high-resolution screens.</p>
      </section>
    </>
  );
}
