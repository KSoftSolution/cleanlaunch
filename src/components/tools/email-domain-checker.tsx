"use client";

import { CheckList, CheckTool } from "./check-tool";
import styles from "./tools.module.css";

export default function EmailDomainChecker() {
  return (
    <CheckTool check="email" label="Domain or email address you send from" placeholder="yourproduct.com" button="Check domain">
      {(report) => (
        <>
          <CheckList items={report.items} />
          {report.records.length > 0 && (
            <details className={`panel ${styles.records}`}>
              <summary>Records found for {report.domain}</summary>
              <dl>
                {report.records.map((r, i) => (
                  <div key={i}><dt>{r.type} · {r.name}</dt><dd>{r.value}</dd></div>
                ))}
              </dl>
            </details>
          )}
        </>
      )}
    </CheckTool>
  );
}
