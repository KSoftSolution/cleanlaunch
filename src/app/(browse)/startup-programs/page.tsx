import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { env } from "@/lib/env";
import { CHECKED_ON, PROGRAMS } from "@/lib/programs-data";
import { Programs } from "./programs";
import styles from "./programs.module.css";

export const metadata: Metadata = {
  title: `${PROGRAMS.length} startup programs with free credits and funding`,
  description: "Free credits from AWS, NVIDIA and Google Cloud, grants, and money from Y Combinator and others. See who can apply and keep track of where you applied.",
  alternates: { canonical: "/startup-programs" },
};

const checked = new Date(`${CHECKED_ON}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Static page: the list ships with the build, filtering and progress happen in the browser. */
export default function StartupProgramsPage() {
  const site = env.NEXT_PUBLIC_SITE_URL;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Startup programs with free credits and funding",
          url: `${site}/startup-programs`,
          numberOfItems: PROGRAMS.length,
          itemListElement: PROGRAMS.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${site}/startup-programs#${p.slug}` })),
        }}
      />
      <Programs />
      <aside className={styles.tips} aria-labelledby="tips-title">
        <h2 id="tips-title"><Icon name="lightbulb" size={18} />Get a yes more often</h2>
        <ol>
          <li><b>Have a live website.</b> Most teams check it first. Launch on <Link href="/submit">Launchevo</Link> so there is a public page to show.</li>
          <li><b>Use your company email.</b> Several programs turn down Gmail and Outlook addresses.</li>
          <li><b>Wait until you need it.</b> Most credits run out after 12 months, used or not.</li>
        </ol>
      </aside>
      <p className={styles.small}>We read every offer on the company&apos;s own page on {checked}. Programs change their rules, and each company decides who gets in. Launchevo isn&apos;t paid by these companies. Names and logos belong to their owners.</p>
    </>
  );
}
