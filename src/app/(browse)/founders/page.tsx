import type { Metadata } from "next";
import Link from "next/link";
import { DaySky } from "@/components/day-sky";
import { JsonLd } from "@/components/json-ld";
import { EmptyState } from "@/components/product-card";
import { env } from "@/lib/env";
import { getFounders } from "@/lib/founders";
import { LiftOff } from "../tools/tool-list";
import { FounderBoard } from "./board";
import { Crew } from "./crew";
import styles from "./founders.module.css";

export const metadata: Metadata = {
  title: "Meet the founders",
  description: "The people behind the products on Launchevo. See who built what, what they launched and where to follow them.",
  alternates: { canonical: "/founders" },
};

export default async function FoundersPage() {
  const founders = await getFounders();
  const site = env.NEXT_PUBLIC_SITE_URL;
  const launches = founders.reduce((n, f) => n + f.launches.length, 0);
  const upvotes = founders.reduce((n, f) => n + f.upvotes, 0);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org", "@type": "ItemList", name: "Founders on Launchevo", url: `${site}/founders`, numberOfItems: founders.length,
          itemListElement: founders.slice(0, 100).map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: `${site}/u/${f.username}` })),
        }}
      />
      <header className={styles.hero}>
        <DaySky />
        <div className={styles.intro}>
          <h1>Meet the <em>founders</em></h1>
          <p>The crew behind the products on Launchevo. Pick someone and see everything they launched.</p>
          {founders.length > 0 && (
            <dl className={styles.totals}>
              {([["Founders", founders.length], ["Launches", launches], ["Upvotes", upvotes]] as const).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v.toLocaleString("en")}</dd></div>)}
            </dl>
          )}
        </div>
        <Crew founders={founders.slice(0, 7)} />
      </header>
      {founders.length ? <FounderBoard founders={founders} /> : (
        <EmptyState icon="users" title="No founders yet" text="Launch a product and you are the first one here." action={<Link href="/submit" className="btn btn-primary">Launch your product</Link>} />
      )}
      {founders.length > 0 && <LiftOff />}
    </>
  );
}
