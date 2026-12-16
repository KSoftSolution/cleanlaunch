"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import type { PreviewReport } from "@/lib/tools/checks";
import { CheckList, CheckTool } from "./check-tool";
import styles from "./tools.module.css";

export default function LinkPreviewChecker() {
  return (
    <CheckTool check="preview" label="Link to preview" placeholder="yourproduct.com" button="Show preview">
      {(report) => <><Preview report={report} /><CheckList items={report.items} /></>}
    </CheckTool>
  );
}

function Preview({ report }: { report: PreviewReport }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  return (
    <div className={`panel ${styles.previewPanel}`}>
      <div className={styles.card}>
        {report.imageData ? (
          // eslint-disable-next-line @next/next/no-img-element -- a data: URL from the report; there is nothing to optimize
          <img src={report.imageData} alt="Share image of the checked page" onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
        ) : (
          <div className={styles.noImage}><Icon name="image" size={28} />{report.imageUrl ? "Image couldn't be loaded" : "No share image"}</div>
        )}
        <div className="ugc">
          <small>{report.host}</small>
          <strong>{report.title || "No title"}</strong>
          {report.description && <p className="muted">{report.description}</p>}
        </div>
      </div>
      {size && <p className={styles.note}>Image size: {size.w} × {size.h} pixels.{size.w < 600 ? " Use 1200 × 630, or apps may show a small thumbnail." : ""}</p>}
    </div>
  );
}
