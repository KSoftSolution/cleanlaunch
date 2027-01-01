import { Suspense } from "react";
import type { Metadata } from "next";
import { clip } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { PageSkeleton } from "@/components/skeleton";
import { baseHost, COST_LABEL, DIRECTORY_GROUPS, LINK_LABEL } from "@/lib/directories";
import { getDirectories, getDirectory } from "@/lib/directories-data";
import { env } from "@/lib/env";
import { DirIcon } from "../dir-icon";
import styles from "../directories.module.css";

export async function generateStaticParams() {
  const slugs = (await getDirectories()).map((d) => d.slug);
  // Cache Components needs at least one param to validate the route at build time.
  return (slugs.length ? slugs : ["product-hunt"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/directories/[slug]">): Promise<Metadata> {
  const dir = await getDirectory((await params).slug);
  if (!dir) return { title: "Not found", robots: { index: false } };
  return {
    title: `Submit your product to ${dir.name}`,
    description: clip(`${dir.name}: ${dir.note.replace(/[.\s]*$/, "")}. Cost: ${COST_LABEL[dir.cost].toLowerCase()}. See what you need before you submit your product, and keep track of it.`, 160),
    alternates: { canonical: `/directories/${dir.slug}` },
  };
}

export default function DirectoryPage({ params }: PageProps<"/directories/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton inShell tiles={0} />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/directories/[slug]">["params"] }) {
  const slug = (await params).slug;
  const all = await getDirectories();
  const dir = all.find((d) => d.slug === slug);
  if (!dir) notFound();
  const site = env.NEXT_PUBLIC_SITE_URL;
  const related = all.filter((d) => d.category === dir.category && d.slug !== dir.slug).slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Directories", item: `${site}/directories` },
            { "@type": "ListItem", position: 2, name: dir.name, item: `${site}/directories/${dir.slug}` },
          ],
        }}
      />
      <header className={styles.head}>
        <Link href="/directories" className={styles.back}><Icon name="arrowLeft" size={14} />All directories</Link>
        <div className={styles.ticket}>
          <DirIcon slug={dir.slug} code={dir.code} />
          <div>
            <h1 className={styles.dirName}>{dir.name}</h1>
            <p>{DIRECTORY_GROUPS[dir.category]}</p>
          </div>
        </div>
      </header>

      <dl className={styles.facts}>
        <div><dt>Price</dt><dd data-good={dir.cost === "free" || undefined}>{COST_LABEL[dir.cost]}</dd></div>
        <div><dt>Link</dt><dd data-good={dir.link_type === "dofollow" || undefined}>{dir.link_type ? LINK_LABEL[dir.link_type] : "–"}</dd></div>
        <div><dt>DR</dt><dd>{dir.dr ?? "–"}</dd></div>
        <div><dt>Website</dt><dd>{baseHost(dir.url) ?? "–"}</dd></div>
      </dl>

      {dir.note && <p className={styles.tip}><Icon name="lightbulb" size={16} />{dir.note}</p>}
      {dir.description && <div className={styles.about}>{dir.description}</div>}

      <div className={styles.ctaRow}>
        <a href={dir.url} target="_blank" rel="noopener noreferrer nofollow" className="btn btn-primary">
          Submit to {dir.name} <Icon name="external" size={16} />
        </a>
        <Link href="/directories" className="btn btn-ghost">Track it on the board</Link>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related">
          <h2 id="related" className={styles.relatedTitle}>More {DIRECTORY_GROUPS[dir.category].toLowerCase()}</h2>
          <ul className={styles.related}>
            {related.map((d) => (
              <li key={d.slug}>
                <Link href={`/directories/${d.slug}`}>
                  <DirIcon slug={d.slug} code={d.code} />
                  <strong>{d.name}</strong>
                  <small>{COST_LABEL[d.cost]}{d.dr != null ? ` · DR ${d.dr}` : ""}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
