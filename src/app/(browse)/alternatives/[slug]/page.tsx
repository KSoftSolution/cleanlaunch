import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { PendingBar } from "@/components/pending-bar";
import { PageSkeleton } from "@/components/skeleton";
import { ALT_CHECKED_ON, getPaidTool, PAID_TOOLS, paidLogo, projectLogo, type PaidTool, type Project } from "@/lib/alternatives-data";
import { env } from "@/lib/env";
import { pageOpenGraph } from "@/lib/seo";
import { compact, longDate, shortDate } from "../format";
import { LaunchYours } from "../launch-yours";
import styles from "../alternatives.module.css";

export const generateStaticParams = () => PAID_TOOLS.map(({ slug }) => ({ slug }));

const names = (list: string[]) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`);

export async function generateMetadata({ params }: PageProps<"/alternatives/[slug]">): Promise<Metadata> {
  const tool = getPaidTool((await params).slug);
  if (!tool) return { title: "Not found", robots: { index: false } };
  const path = `/alternatives/${tool.slug}`;
  const title = tool.open === 1 ? `Open source ${tool.name} alternative: ${tool.projects[0].name}` : `${tool.open} open source ${tool.name} alternatives`;
  const description = `Replace ${tool.name} with ${names(tool.projects.slice(0, 3).map((p) => p.name))}. Compare GitHub stars, licence, last update and how each one runs.`;
  return { title, description, alternates: { canonical: path }, openGraph: pageOpenGraph(path, { title, description }) };
}

/** The param is read inside <Suspense>, like the tool pages: one prefetched shell serves every page. */
export default function AlternativePage({ params }: PageProps<"/alternatives/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton inShell tiles={0} />}>
      <Content params={params} />
    </Suspense>
  );
}

/** Every answer is read off the list above it, so it can't say something the list doesn't. */
function questions(t: PaidTool): [string, string][] {
  const [top] = t.projects;
  const apps = t.projects.filter((p) => p.run === "app").map((p) => p.name);
  const hosts = t.projects.filter((p) => p.run === "host").map((p) => p.name);
  const limited = t.projects.filter((p) => !p.licence).map((p) => p.name);
  return [
    [t.open === 1 ? `What is an open source alternative to ${t.name}?` : `What is the most popular open source alternative to ${t.name}?`, `${top.name}, with ${top.stars.toLocaleString("en-US")} stars on GitHub on ${longDate(ALT_CHECKED_ON)}. ${top.about}`],
    [
      `Do I need a server to replace ${t.name}?`,
      [apps.length && `${names(apps)} ${apps.length > 1 ? "install" : "installs"} on your own device.`, hosts.length && `${names(hosts)} ${hosts.length > 1 ? "run" : "runs"} on a server. If you don't want to manage one, check the project's website for a hosted plan.`].filter(Boolean).join(" "),
    ],
    [
      t.projects.length === 1 ? `Is ${top.name} free?` : `Are these ${t.name} alternatives free?`,
      `The code is free to download and run yourself. You may still pay for a server, and some projects sell hosting or extra features.${limited.length ? ` ${names(limited)} ${limited.length > 1 ? "have licences" : "has a licence"} with extra limits, so read ${limited.length > 1 ? "them" : "it"} before business use.` : ""}`,
    ],
  ];
}

async function Content({ params }: { params: PageProps<"/alternatives/[slug]">["params"] }) {
  const tool = getPaidTool((await params).slug);
  if (!tool) notFound();
  const site = env.NEXT_PUBLIC_SITE_URL;
  const url = `${site}/alternatives/${tool.slug}`;
  const faq = questions(tool);
  const open = tool.projects.filter((p) => p.licence);
  const limited = tool.projects.filter((p) => !p.licence);
  const near = PAID_TOOLS.filter((t) => t.group === tool.group && t.slug !== tool.slug).slice(0, 6);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Open source ${tool.name} alternatives`,
            url,
            numberOfItems: open.length,
            itemListElement: open.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, description: p.about, url: p.site ?? `https://github.com/${p.repo}` })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Open source alternatives", item: `${site}/alternatives` },
              { "@type": "ListItem", position: 2, name: tool.name, item: url },
            ],
          },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        ]}
      />

      <header className={styles.head}>
        <Link href="/alternatives" className={styles.back}><Icon name="arrowLeft" size={14} />All alternatives</Link>
        <div className={styles.headRow}>
          <span className={styles.logo} data-big><Image src={paidLogo(tool.slug)} alt="" width={44} height={44} unoptimized priority /></span>
          <h1>{tool.projects.length === 1 ? "An open source alternative" : "Open source alternatives"} to {tool.name}</h1>
        </div>
        <p>{tool.name} is {tool.what}. {tool.projects.length === 1 ? "This project does a similar job, and you can run it yourself." : "These projects do a similar job, and you can run them yourself."}</p>
      </header>

      <section aria-labelledby="alt-open">
        <div className={styles.listHead}>
          <h2 id="alt-open">{open.length} open source {open.length === 1 ? "alternative" : "alternatives"}</h2>
          {open.length > 1 && <p>Most GitHub stars first</p>}
        </div>
        <Projects list={open} />
      </section>

      {limited.length > 0 && (
        <section aria-labelledby="alt-limited">
          <div className={styles.listHead}>
            <h2 id="alt-limited">Public code, with limits</h2>
          </div>
          <p className={styles.note}>You can read and run this code yourself, but the licence limits some uses, so it isn&apos;t open source. Read it before business use.</p>
          <Projects list={limited} />
        </section>
      )}

      <section className={styles.faq} aria-labelledby="alt-faq">
        <h2 id="alt-faq">Before you switch</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}<Icon name="plus" size={16} /></summary>
            <p>{a}</p>
          </details>
        ))}
      </section>

      <LaunchYours name={tool.name} />

      {near.length > 0 && (
        <nav aria-labelledby="alt-near" className={styles.near}>
          <h2 id="alt-near">Replace something else</h2>
          <ul>
            {near.map((t) => (
              <li key={t.slug}><Link href={`/alternatives/${t.slug}`} prefetch={false}><Image src={paidLogo(t.slug)} alt="" width={22} height={22} unoptimized />{t.name}<PendingBar /></Link></li>
            ))}
          </ul>
        </nav>
      )}
      <p className={styles.small}>Stars, licences and dates were read from GitHub on {longDate(ALT_CHECKED_ON)}. Some projects keep their main code outside GitHub, so their stars look low. Launchevo isn&apos;t paid by these projects. Names and logos belong to their owners.</p>
    </>
  );
}

function Projects({ list }: { list: Project[] }) {
  return (
    <ol className={styles.projects}>
      {list.map((p) => (
        <li key={p.key}>
          <span className={styles.logo}><Image src={projectLogo(p.key)} alt="" width={34} height={34} unoptimized /></span>
          <div className={styles.body}>
            <h3>{p.name}</h3>
            <p>{p.about}</p>
            <ul className={styles.facts}>
              <li><Icon name="star" size={13} /><span><b>{compact(p.stars)}</b> stars</span></li>
              <li><Icon name={p.run === "app" ? "download" : "satellite"} size={13} />{p.run === "app" ? "Installs on your device" : "Runs on your server"}</li>
              <li data-limited={!p.licence || undefined}><Icon name="shield" size={13} />{p.licence ?? "Limited licence"}</li>
              <li><Icon name="clock" size={13} />Updated {shortDate(p.pushed)}</li>
            </ul>
          </div>
          <div className={styles.links}>
            {p.site && <a href={p.site} target="_blank" rel="noopener" className="btn btn-primary btn-sm">Website<span className="sr-only"> of {p.name}</span></a>}
            <a href={`https://github.com/${p.repo}`} target="_blank" rel="noopener" className="btn btn-ghost btn-sm"><Icon name="github" size={15} />GitHub<span className="sr-only"> page of {p.name}</span></a>
          </div>
        </li>
      ))}
    </ol>
  );
}
