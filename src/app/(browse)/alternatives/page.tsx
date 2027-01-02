import type { Metadata } from "next";
import Image from "next/image";
import { DaySky } from "@/components/day-sky";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { ALT_CHECKED_ON, PAID_TOOLS, PROJECT_COUNT, paidLogo, projectLogo } from "@/lib/alternatives-data";
import { env } from "@/lib/env";
import { longDate } from "./format";
import { Finder } from "./finder";
import { LaunchYours } from "./launch-yours";
import styles from "./alternatives.module.css";

export const metadata: Metadata = {
  title: "Open source alternatives to popular software",
  description: `Free and open source replacements for ${PAID_TOOLS.length} paid tools like Notion, Slack and Figma. Compare stars, licence and last update, then switch.`,
  alternates: { canonical: "/alternatives" },
};

const SWAPS = ["notion", "slack", "figma", "zoom"].flatMap((s) => PAID_TOOLS.find((t) => t.slug === s) ?? []);

/** Static page: the list ships with the build and filtering happens in the browser. */
export default function AlternativesPage() {
  const site = env.NEXT_PUBLIC_SITE_URL;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Open source alternatives to popular software",
          url: `${site}/alternatives`,
          numberOfItems: PAID_TOOLS.length,
          itemListElement: PAID_TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: `${t.name} alternatives`, url: `${site}/alternatives/${t.slug}` })),
        }}
      />
      <header className={styles.hero}>
        <DaySky />
        <div className={styles.heroText}>
          <h1>Stop renting software. Own it.</h1>
          <p>{PROJECT_COUNT} open source projects that can replace {PAID_TOOLS.length} paid tools. Pick the one you pay for.</p>
        </div>
        <ul className={styles.swaps} aria-hidden="true">
          {SWAPS.map((t) => (
            <li key={t.slug}>
              <span><Image src={paidLogo(t.slug)} alt="" width={28} height={28} unoptimized />{t.name}</span>
              <Icon name="arrowRight" size={16} />
              <span><Image src={projectLogo(t.projects[0].key)} alt="" width={28} height={28} unoptimized />{t.projects[0].name}</span>
            </li>
          ))}
        </ul>
      </header>

      {/* Only what the cards show goes to the browser. */}
      <Finder tools={PAID_TOOLS.map((t) => ({ slug: t.slug, name: t.name, group: t.group, what: t.what, projects: t.projects.map((p) => ({ key: p.key, name: p.name })) }))} />
      <LaunchYours />
      <p className={styles.small}>Stars, licences and dates were read from GitHub on {longDate(ALT_CHECKED_ON)}. Launchevo isn&apos;t paid by these projects. Names and logos belong to their owners.</p>
    </>
  );
}
