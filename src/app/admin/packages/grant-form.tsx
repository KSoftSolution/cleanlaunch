"use client";

import { startTransition, useActionState, useState } from "react";
import { grantPackage, type GrantState } from "@/app/admin/actions";
import { CURRENCY, LIMITS, MAX_OFFLINE_AMOUNT, PAY_METHODS, adTotal, hasBundle, type PayMethod, type PlanKind, type Pricing } from "@/lib/pricing";
import { formatMoney } from "@/lib/format";
import { isoWeekOf, shiftWeek, weekDates, weekLabel, weekRange } from "@/lib/weeks";
import { Icon } from "@/components/icon";
import styles from "./packages.module.css";

type Props = {
  productId: string;
  live: boolean;
  isPremium: boolean;
  /** Booked ad weeks as "feed:2026-W51". */
  booked: string[];
  thisWeek: string;
  pricing: Pricing;
};

/** Assign one package to one product. Ads need a live product and free weeks; Premium needs a product without it. */
export function GrantForm({ productId, live, isPremium, booked, thisWeek, pricing }: Props) {
  const [state, action, pending] = useActionState<GrantState, FormData>(grantPackage, {});
  const [choice, setChoice] = useState<PlanKind>("premium");
  const [date, setDate] = useState(weekRange(thisWeek)[0]);
  const [count, setCount] = useState(1);
  const [method, setMethod] = useState<PayMethod>("free");
  const [amount, setAmount] = useState("");

  const done = state.ok && !pending && <span role="status" className={styles.ok}>{state.ok}</span>;
  if (isPremium && !live) {
    return <div className={styles.grant}><p className="muted">Has Premium. Ads become available once the product is live.</p>{done}</div>;
  }

  const kind: PlanKind = choice === "premium" && isPremium ? "ad_feed" : choice;
  const placement = kind === "ad_sidebar" ? "sidebar" : "feed";
  const ad = kind === "premium" ? null : pricing.ads[placement];
  const plan = ad ?? pricing.premium;

  // Ads run Monday to Sunday, so the chosen date picks the week that contains it.
  const minDate = weekRange(thisWeek)[0];
  const maxDate = weekRange(shiftWeek(thisWeek, 52))[1];
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= minDate && date <= maxDate;
  const first = dateOk ? isoWeekOf(new Date(`${date}T00:00:00Z`)) : null;
  const weeks = ad && first ? Array.from({ length: count }, (_, i) => shiftWeek(first, i)) : [];
  const isBooked = (w: string) => booked.includes(`${placement}:${w}`);
  const blocked = !!ad && (weeks.length === 0 || weeks.some(isBooked));
  const listPrice = ad ? adTotal(ad, count) : plan.price;

  return (
    <form
      className={styles.grant}
      onSubmit={(e) => {
        // Dispatched by hand: a form `action` would reset the fields, losing input when the server reports an error.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="product_id" value={productId} />
      <div className={styles.kinds} role="radiogroup" aria-label="Package">
        {([
          ["premium", "Premium", isPremium],
          ["ad_feed", "Feed ad", !live],
          ["ad_sidebar", "Sidebar ad", !live],
        ] as const).map(([k, label, disabled]) => (
          <label key={k} aria-disabled={disabled || undefined}>
            <input type="radio" name="kind" value={k} checked={kind === k} disabled={disabled} onChange={() => setChoice(k)} />
            {label}
          </label>
        ))}
      </div>

      <section className={styles.details} aria-label="Package details">
        <header>
          <strong>{plan.name}</strong>
          <span>{formatMoney(plan.price, CURRENCY)} {ad ? "per week" : "once per product"}</span>
        </header>
        {plan.blurb && <p className="muted">{plan.blurb}</p>}
        <ul>
          {plan.perks.map((perk) => <li key={perk}>{perk}</li>)}
          {ad && hasBundle(ad) && <li>{ad.bundle.percentOff}% off from {ad.bundle.minWeeks} weeks</li>}
        </ul>
        {!plan.active && <small className="muted">Not on sale publicly right now. You can still assign it.</small>}
      </section>

      {ad && (
        <>
          <div className={styles.fields}>
            <label className={styles.field}>
              Start date
              <input type="date" className="input" required min={minDate} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)} />
              <small>Ads run Monday to Sunday (UTC). The week containing this date is used.</small>
            </label>
            <label className={styles.field}>
              How many weeks
              <select className="input" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                {Array.from({ length: LIMITS.maxWeeks }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? "week" : "weeks"}</option>)}
              </select>
            </label>
          </div>
          <ul className={styles.weeks} aria-label="Ad dates">
            {weeks.map((w) => (
              <li key={w} data-booked={isBooked(w) || undefined}>
                <input type="hidden" name="weeks" value={w} />
                <strong>{weekDates(w)}</strong>
                <span className={isBooked(w) ? styles.err : "muted"}>{weekLabel(w, true)}{isBooked(w) ? " · Already booked" : " · Free slot"}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className={styles.fields}>
        <label className={styles.field}>
          Payment
          <select name="method" className="input" value={method} onChange={(e) => setMethod(e.target.value as PayMethod)}>
            {Object.entries(PAY_METHODS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {method !== "free" && (
          <label className={styles.field}>
            Amount received (₹)
            <input name="amount" type="number" className="input" required min={1} max={MAX_OFFLINE_AMOUNT / 100} step="0.01" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <small>List price: {formatMoney(listPrice, CURRENCY)}</small>
          </label>
        )}
      </div>

      <label className={styles.field}>
        Note (optional)
        <input name="note" className="input" maxLength={500} placeholder="e.g. Cash received at the office" />
        <small>Saved with the payment. The maker can see it.</small>
      </label>

      <div className={styles.grantFoot}>
        <button className="btn btn-primary btn-sm" disabled={pending || blocked}>
          <Icon name="gift" size={14} />
          {pending ? "Assigning…" : "Assign package"}
        </button>
        {state.error && !pending && <span role="alert" className={styles.err}>{state.error}</span>}
        {done}
      </div>
    </form>
  );
}
