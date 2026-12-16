"use client";

import { useId, useState } from "react";
import styles from "./tools.module.css";

/** [days from launch, task]. Mirrors the launch checklist. */
const PLAN: { title: string; steps: [number, string][] }[] = [
  {
    title: "The week before",
    steps: [
      [-7, "Fix the problems on your landing page"],
      [-6, "Make sure your link looks good when shared"],
      [-6, "Set up SPF, DKIM and DMARC so sign-up emails arrive"],
      [-5, "Sign up as a new user on a phone and fix what slows you down"],
      [-4, "Make one real payment and refund it"],
      [-3, "Check that analytics counts a visit and a sign-up"],
      [-7, "Submit your product and pick a launch date"],
    ],
  },
  {
    title: "The day before",
    steps: [
      [-1, "Cut your tagline until a stranger gets it in one read"],
      [-1, "Write the posts you will publish"],
      [-1, "Create a tagged link for every post"],
      [-1, "Take fresh screenshots that show the product in use"],
      [-1, "Tell the people who asked for this product when it goes live"],
      [-1, "Stop shipping risky changes until the launch is over"],
    ],
  },
  {
    title: "Launch day",
    steps: [
      [0, "Open your listing and your site, and click through both"],
      [0, "Post a first comment: why you built it and who it is for"],
      [0, "Publish your posts and email your list"],
      [0, "Answer every comment, starting with the critical ones"],
      [0, "Watch error logs and sign-ups through the day"],
    ],
  },
  {
    title: "The week after",
    steps: [
      [1, "Thank the people who helped, and share what you learned"],
      [3, "Talk to five new users about what they expected"],
      [5, "Fix the problem that came up most often"],
      [5, "Ask happy users for a review on your listing"],
      [7, "See which links brought users who stayed, and do more of that"],
    ],
  },
];

const fmt = new Intl.DateTimeFormat("en", { weekday: "short", day: "numeric", month: "short" });

export default function LaunchDatePlanner() {
  const id = useId();
  const [value, setValue] = useState("");
  const [y, m, d] = value.split("-").map(Number);
  const launch = value && y && m && d ? new Date(y, m - 1, d) : null;
  const on = (offset: number) => {
    const date = new Date(launch!);
    date.setDate(date.getDate() + offset);
    return fmt.format(date);
  };

  return (
    <>
      <div className={`panel ${styles.form}`}>
        <div className="field">
          <label htmlFor={id}>Launch date</label>
          <input id={id} className="input" type="date" value={value} onChange={(e) => setValue(e.target.value)} />
          <small>Every step below gets a date counted from this day.</small>
        </div>
      </div>
      {launch ? (
        PLAN.map((p) => (
          <section key={p.title} className={`panel ${styles.phase}`}>
            <h2>{p.title}</h2>
            <ul>
              {p.steps.map(([offset, text]) => (
                <li key={text}>
                  <span>{text}</span>
                  <strong style={{ flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{on(offset)}</strong>
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <p className={`panel ${styles.empty}`}>Pick your launch date to get a dated plan.</p>
      )}
    </>
  );
}
