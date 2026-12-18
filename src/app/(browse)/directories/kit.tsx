"use client";

import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { KIT_LIMITS, type Kit, setKitField, useDirectoryState } from "./store";
import styles from "./directories.module.css";

const FIELDS: { key: keyof Kit; label: string; placeholder: string; multiline?: boolean }[] = [
  { key: "name", label: "Product name", placeholder: "Acme" },
  { key: "url", label: "Website", placeholder: "https://acme.com" },
  { key: "tagline", label: "Tagline", placeholder: "Invoices that chase themselves" },
  { key: "description", label: "Short description", placeholder: "What it does, who it is for, and why it is better.", multiline: true },
];

/** Write the listing copy once, then copy it into every form. It never leaves this browser. */
export function LaunchKit() {
  const { kit } = useDirectoryState();
  return (
    <details className={styles.kit}>
      <summary>
        <Icon name="box" size={18} />
        <span><strong>Launch kit</strong><small>Write your copy once, then paste it into every form.</small></span>
        <Icon name="plus" size={16} />
      </summary>
      <div className={styles.kitBody}>
        {FIELDS.map(({ key, label, placeholder, multiline }) => {
          const value = kit[key];
          const max = KIT_LIMITS[key];
          const id = `kit-${key}`;
          return (
            <div key={key} className={styles.kitField}>
              <div className={styles.kitLabel}>
                <label htmlFor={id}>{label}</label>
                <span aria-hidden="true" data-near={value.length > max * 0.9 || undefined}>{value.length}/{max}</span>
              </div>
              <div className={styles.kitInput}>
                {multiline ? (
                  <textarea id={id} rows={3} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => setKitField(key, e.target.value)} />
                ) : (
                  <input id={id} type={key === "url" ? "url" : "text"} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => setKitField(key, e.target.value)} autoComplete="off" />
                )}
                {value && <CopyButton text={value} />}
              </div>
            </div>
          );
        })}
        <p className={styles.kitNote}><Icon name="lock" size={13} />Saved only in this browser. Nothing is uploaded.</p>
      </div>
    </details>
  );
}
