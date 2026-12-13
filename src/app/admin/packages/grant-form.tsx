"use client";

import { useActionState, useState } from "react";
import { grantPackage, type GrantState } from "@/app/admin/actions";
import { LIMITS } from "@/lib/pricing";
import { Icon } from "@/components/icon";
import styles from "./packages.module.css";

type Kind = "premium" | "ad_feed" | "ad_sidebar";
export type WeekOption = { id: string; label: string; dates: string; taken: { feed: boolean; sidebar: boolean } };

/** Assign one package to one product. Ads need a live product and free weeks; Premium needs a product without it. */
export function GrantForm({ productId, live, isPremium, weeks }: { productId: string; live: boolean; isPremium: boolean; weeks: WeekOption[] }) {
  const [state, action, pending] = useActionState<GrantState, FormData>(grantPackage, {});
  const [kind, setKind] = useState<Kind>(isPremium ? "ad_feed" : "premium");
  const placement = kind === "ad_sidebar" ? "sidebar" : "feed";
  const canAd = live;
  const nothing = isPremium && !canAd;

  if (nothing) return <p className="muted">Has Premium. Ads become available once the product is live.</p>;

  return (
    <form action={action} className={styles.grant}>
      <input type="hidden" name="product_id" value={productId} />
      <div className={styles.kinds} role="radiogroup" aria-label="Package">
        {([
          ["premium", "Premium", isPremium],
          ["ad_feed", "Feed ad", !canAd],
          ["ad_sidebar", "Sidebar ad", !canAd],
        ] as const).map(([k, label, disabled]) => (
          <label key={k} aria-disabled={disabled || undefined}>
            <input type="radio" name="kind" value={k} checked={kind === k} disabled={disabled} onChange={() => setKind(k)} />
            {label}
          </label>
        ))}
      </div>

      {kind !== "premium" && (
        <fieldset className={styles.weeks}>
          <legend className="muted">Weeks (up to {LIMITS.maxWeeks})</legend>
          {weeks.map((w) => {
            const taken = w.taken[placement];
            return (
              <label key={w.id} title={taken ? "Already booked" : w.dates} aria-disabled={taken || undefined}>
                <input type="checkbox" name="weeks" value={w.id} disabled={taken} />
                <span>{w.label}</span>
                <small>{taken ? "Booked" : w.dates}</small>
              </label>
            );
          })}
        </fieldset>
      )}

      <input name="note" className="input" maxLength={500} placeholder="Note to the maker (optional), e.g. Thanks for the feedback!" />

      <div className={styles.grantFoot}>
        <button className="btn btn-primary btn-sm" disabled={pending}>
          <Icon name="gift" size={14} />
          {pending ? "Assigning…" : "Assign for free"}
        </button>
        {state.error && <span role="alert" className={styles.err}>{state.error}</span>}
        {state.ok && !pending && <span role="status" className={styles.ok}>{state.ok}</span>}
      </div>
    </form>
  );
}
