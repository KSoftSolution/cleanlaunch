"use client";

import { Icon } from "@/components/icon";
import { CheckList, CheckTool } from "./check-tool";
import styles from "./tools.module.css";

const LABEL: Record<number, string> = { 200: "OK", 301: "Moved permanently", 302: "Temporary redirect", 303: "See other", 307: "Temporary redirect", 308: "Permanent redirect", 403: "Forbidden", 404: "Not found", 410: "Gone", 500: "Server error", 503: "Unavailable" };
const level = (status: number) => (status < 300 ? "pass" : status < 400 ? "warn" : "fail");

export default function RedirectChecker() {
  return (
    <CheckTool check="redirects" label="Link to follow" placeholder="yourproduct.com/old-page" button="Follow link">
      {(report) => (
        <>
          <div className="panel">
            <ol className={styles.hops}>
              {report.hops.map((h, i) => (
                <li key={i} data-status={level(h.status)}>
                  <span className={styles.code}>{h.status}</span>
                  <div className="ugc">
                    <strong>{h.url}</strong>
                    <p className="muted">{LABEL[h.status] ?? "Response"} · {h.ms} ms</p>
                  </div>
                </li>
              ))}
              {report.stoppedBy && <li data-status="fail"><span className={styles.code}><Icon name="x" size={16} /></span><div><strong>Stopped here</strong><p className="muted">{report.stoppedBy}</p></div></li>}
            </ol>
          </div>
          <CheckList items={report.items} />
        </>
      )}
    </CheckTool>
  );
}
