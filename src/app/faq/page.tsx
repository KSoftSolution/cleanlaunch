import type { Metadata } from "next";
import { pageOpenGraph } from "@/lib/seo";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { JsonLd } from "@/components/json-ld";
import { FAQ_GROUPS } from "./groups";
import styles from "@/components/info-page.module.css";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about launching on Launchevo: how the weekly board works, what it costs, premium listings, directory submissions, badges and your account.",
  alternates: { canonical: "/faq" },
  openGraph: pageOpenGraph("/faq"),
};

export default function FaqPage() {
  return (
    <InfoPage kicker="Help" title="Frequently asked questions" lead={<>Short answers about launching, pricing and growing on Launchevo. Can&apos;t find yours? <Link href="/contact">Ask us</Link>.</>}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ_GROUPS.flatMap((g) => g.items).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.text } })),
        }}
      />
      <div className={styles.faq}>
        {FAQ_GROUPS.map((g) => (
          <div key={g.title} className={styles.faqGroup}>
            <h2>{g.title}</h2>
            {g.items.map((i) => (
              <details key={i.q}>
                <summary>{i.q}</summary>
                <div>{i.a}</div>
              </details>
            ))}
          </div>
        ))}
      </div>
    </InfoPage>
  );
}
