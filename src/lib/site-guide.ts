import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { FAQ_GROUPS } from "@/app/faq/groups";
import { TAGS } from "@/lib/cache-tags";
import { COMPANY, SUPPORT_EMAIL } from "@/lib/company";
import { getDirectoryPlans } from "@/lib/directory-service-data";
import { planParts } from "@/lib/directory-service";
import { getDirectories } from "@/lib/directories-data";
import { env } from "@/lib/env";
import { formatMoney } from "@/lib/format";
import { getCategoriesWithCounts } from "@/lib/home";
import { INVESTORS } from "@/lib/investors-data";
import { getPricing } from "@/lib/plans";
import { AD_PLACEMENTS, CURRENCY } from "@/lib/pricing";
import { ALT_CHECKED_ON, PAID_TOOLS, PROJECT_COUNT } from "@/lib/alternatives-data";
import { CHECKED_ON, PROGRAMS } from "@/lib/programs-data";
import { getSiteSettings } from "@/lib/site-settings";
import { publicDb } from "@/lib/supabase/public";
import { TOOLS } from "@/lib/tools/registry";

/**
 * The site described for machines: llms.txt (short), llms-full.txt (everything) and facts.json.
 * All three are built from the data the pages use, so a price or a count can't say something else here.
 */
const site = env.NEXT_PUBLIC_SITE_URL;
const line = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

type Listed = {
  slug: string; name: string; tagline: string; problem: string | null; audience: string | null; features: string[] | null; pricing_model: string | null;
  website_url: string | null; upvote_count: number; launch_date: string | null; category: { name: string } | null;
};

/** Anonymous client: RLS returns only public, approved products. */
async function getListed(): Promise<Listed[]> {
  const { data, error } = await publicDb
    .from("products")
    .select("slug, name, tagline, problem, audience, features, pricing_model, website_url, upvote_count, launch_date, category:categories(name)")
    .eq("status", "approved")
    .order("upvote_count", { ascending: false })
    .limit(100);
  if (error) {
    cacheLife("minutes"); // never keep a failed answer for an hour
    console.error("[guide.products]", error.code, error.message);
  }
  return (data ?? []) as unknown as Listed[];
}

async function getOffer() {
  const [pricing, settings, plans] = await Promise.all([getPricing(), getSiteSettings(), getDirectoryPlans().catch(() => [])]);
  const money = (amount: number) => formatMoney(amount, CURRENCY);
  const { premium } = pricing;
  const ads = AD_PLACEMENTS.map((p) => pricing.ads[p]).filter((a) => a.active);
  return {
    free: !settings.requirePlan,
    premium: premium.active ? premium : null,
    ads,
    plans,
    lines: [
      settings.requirePlan ? "Launch: submitting and review are free. A Premium listing is needed to publish." : "Launch: free. The product page stays online.",
      ...(premium.active ? [`${premium.name} listing: ${money(premium.price)} once per product. ${premium.perks.map(line).join("; ")}.`] : []),
      ...ads.map((a) => `${a.name}: ${money(a.price)} per week. ${line(a.blurb)}`),
      ...plans.map((p) => `${p.name} directory submission package: ${money(p.price_cents)} once. ${planParts(p).join(", ")}, done within ${p.delivery_days} days.`),
    ],
  };
}

const summary = (free: boolean) =>
  `Launchevo is a launch and growth platform for new software. Makers ${free ? "launch for free" : "submit for free"} on a weekly board, collect upvotes and reviews from early adopters, and keep a permanent public page. It also has free launch and SEO tools, a startup directory list, a list of startup programs with free credits, and an investor list.`;

const HOW = `1. Create an account and submit a product. A person reviews it within 24 hours.
2. It launches on a chosen day and competes on that week's board (Monday to Sunday, UTC) by upvotes.
3. The page stays online with its reviews, discussion and screenshots.`;

function keyPages(directories: number) {
  return list([
    `[Home](${site}/): all launches, ranked by upvotes`,
    `[This week](${site}/week): the live weekly board`,
    `[Explore](${site}/explore): new products as cards or a list`,
    `[Founders](${site}/founders): the people behind the products`,
    `[Pricing](${site}/pricing): launching, Premium listing and weekly ads`,
    `[Create an account](${site}/signup): the first step to launch a product`,
  ]) + `\n\n## Resources for founders\n` + list([
    `[Free startup credits](${site}/startup-programs): ${PROGRAMS.length} programs with credits, tools and funding, and who can apply`,
    `[Open source alternatives](${site}/alternatives): ${PROJECT_COUNT} projects that can replace ${PAID_TOOLS.length} paid tools`,
    `[Startup directories](${site}/directories): ${directories ? `${directories} ` : ""}places to list a product, with price and link type`,
    `[Done-for-you submissions](${site}/directories/autosubmit): we submit a product to directories by hand`,
    `[Investors](${site}/investors): ${INVESTORS.length} investors who back first-time founders`,
  ]);
}

const REPORTS = [
  `[SEO report](${site}/seo): what Google can find on a website, what to fix first, and improved files to copy`,
  `[AI report](${site}/ai-report): which AI assistants may read a website, what they can learn from it and what to fix`,
];

const ABOUT = list([
  `[About](${site}/about): what Launchevo is and who runs it`,
  `[FAQ](${site}/faq): how the board, payments and accounts work`,
  `[Contact](${site}/contact): address, phone and email`,
  `[Terms of service](${site}/terms)`,
  `[Privacy policy](${site}/privacy)`,
  `[Refund and cancellation policy](${site}/refund-policy)`,
  `[Delivery policy](${site}/shipping-policy)`,
]);

const productLine = (p: Listed) => `[${line(p.name)}](${site}/p/${p.slug}): ${line(p.tagline)}${p.category ? ` (${p.category.name})` : ""}`;

/** https://llmstxt.org: a short markdown guide so AI assistants can understand and cite the site. */
export async function buildLlmsTxt(): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog, TAGS.pricing, TAGS.settings, TAGS.directories, TAGS.directoryPlans);
  const [products, offer, directories] = await Promise.all([getListed(), getOffer(), getDirectories().catch(() => [])]);
  return `# Launchevo

> ${summary(offer.free)}

## Key pages
${keyPages(directories.length)}

## How launching works
${HOW}

## Prices
${list(offer.lines)}

## Website reports
${list(REPORTS)}

## Free tools
${list(TOOLS.map((t) => `[${t.name}](${site}/tools/${t.slug}): ${t.summary}`))}
${products.length ? `\n## Products launched here\n${list(products.map(productLine))}\n` : ""}
## Company and policies
${ABOUT}

## Optional
- [Full text version](${site}/llms-full.txt): this guide with product details, every startup program and the full FAQ
- [Facts](${site}/facts.json): name, company, contact and prices as JSON
`;
}

/** The long version: what the main pages say, as one text file. */
export async function buildLlmsFullTxt(): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog, TAGS.pricing, TAGS.settings, TAGS.directories, TAGS.directoryPlans);
  const [products, offer, directories] = await Promise.all([getListed(), getOffer(), getDirectories().catch(() => [])]);
  const product = (p: Listed) => {
    const rows = [
      `Page: ${site}/p/${p.slug}`,
      p.website_url && `Website: ${line(p.website_url)}`,
      p.category && `Category: ${p.category.name}`,
      p.problem && `Problem it solves: ${line(p.problem)}`,
      p.audience && `Made for: ${line(p.audience)}`,
      p.features?.length && `Features: ${p.features.map(line).join("; ")}`,
      p.pricing_model && `Pricing: ${line(p.pricing_model)}`,
      p.launch_date && `Launched: ${p.launch_date}`,
      `Upvotes: ${p.upvote_count}`,
    ].filter((r): r is string => !!r);
    return `### ${line(p.name)}\n${line(p.tagline)}\n\n${list(rows)}`;
  };
  return `# Launchevo: full guide

> ${summary(offer.free)}

Website: ${site}
Run by: ${COMPANY.name}, ${COMPANY.city}, ${COMPANY.state}, ${COMPANY.country}

## Key pages
${keyPages(directories.length)}

## How launching works
${HOW}

## Prices
Every payment is one-time, in Indian rupees, through Razorpay. Nothing renews by itself.

${list(offer.lines)}

## Questions and answers
${FAQ_GROUPS.map((g) => `### ${g.title}\n\n${g.items.map((i) => `**${i.q}**\n${i.text}`).join("\n\n")}`).join("\n\n")}
${products.length ? `\n## Products launched here\nThe makers wrote these descriptions.\n\n${products.map(product).join("\n\n")}\n` : ""}
## Website reports
${list(REPORTS)}

## Free tools
${list(TOOLS.map((t) => `[${t.name}](${site}/tools/${t.slug}): ${t.summary}`))}

## Open source alternatives to paid software
Read from GitHub on ${ALT_CHECKED_ON}. Most GitHub stars first.

${list(PAID_TOOLS.map((t) => `[${t.name} alternatives](${site}/alternatives/${t.slug}): ${t.projects.filter((p) => p.licence).map((p) => p.name).join(", ")}`))}

## Startup programs with free credits and funding
Checked on ${CHECKED_ON}. Each company decides who gets in, and offers change. Who can apply is on ${site}/startup-programs

${list(PROGRAMS.map((p) => `${line(p.name)}: ${[...new Set(Object.values(p.offers).map((o) => line(o?.text)).filter(Boolean))].join(" / ")}`))}
${directories.length ? `\n## Startup directories\n${list(directories.map((d) => `[${line(d.name)}](${site}/directories/${d.slug}): ${line(d.note)}`))}\n` : ""}
## Company and policies
${ABOUT}
`;
}

/** Key facts as JSON. Only things the public pages already say. */
export async function buildFacts(): Promise<Record<string, unknown>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.catalog, TAGS.pricing, TAGS.settings, TAGS.directories, TAGS.directoryPlans);
  const [offer, directories, categories] = await Promise.all([getOffer(), getDirectories().catch(() => []), getCategoriesWithCounts().catch(() => [])]);
  const price = (name: string, amount: number, per: string, includes: string[]) => ({ name, price: amount / 100, currency: CURRENCY, per, includes });
  return {
    name: "Launchevo",
    url: site,
    description: summary(offer.free),
    audience: "Founders and makers launching new software, and early adopters looking for it",
    company: { legalName: COMPANY.name, address: { street: COMPANY.street, city: COMPANY.city, state: COMPANY.state, postalCode: COMPANY.postcode, country: COMPANY.country } },
    contact: { page: `${site}/contact`, phone: COMPANY.phone, email: SUPPORT_EMAIL || undefined, hours: COMPANY.hours },
    launch: { freeToSubmit: true, freeToPublish: offer.free, review: "By a person, within 24 hours", board: "Weekly, Monday to Sunday (UTC), ranked by upvotes" },
    prices: [
      ...(offer.premium ? [price(`${offer.premium.name} listing`, offer.premium.price, "product, once", offer.premium.perks.map(line))] : []),
      ...offer.ads.map((a) => price(a.name, a.price, "week", a.perks.map(line))),
      ...offer.plans.map((p) => price(`${p.name} directory submission package`, p.price_cents, "product, once", planParts(p))),
    ],
    payments: { provider: "Razorpay", subscription: false, refundPolicy: `${site}/refund-policy` },
    categories: categories.map((c) => c.name),
    resources: {
      freeTools: { count: TOOLS.length, url: `${site}/tools` },
      openSourceAlternatives: { paidTools: PAID_TOOLS.length, projects: PROJECT_COUNT, checkedOn: ALT_CHECKED_ON, url: `${site}/alternatives` },
      startupPrograms: { count: PROGRAMS.length, checkedOn: CHECKED_ON, url: `${site}/startup-programs` },
      ...(directories.length ? { startupDirectories: { count: directories.length, url: `${site}/directories` } } : {}),
      investors: { count: INVESTORS.length, url: `${site}/investors` },
    },
    logo: `${site}/icon.svg`,
    guides: { short: `${site}/llms.txt`, full: `${site}/llms-full.txt`, sitemap: `${site}/sitemap.xml` },
  };
}
