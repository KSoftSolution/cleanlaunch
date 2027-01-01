import { env } from "@/lib/env";

/**
 * Agentic Resource Discovery manifest (https://agenticresourcediscovery.org): tells AI agents which
 * machine-readable resources the site offers. Static: the entries only change with a deploy.
 */
export function GET() {
  const site = env.NEXT_PUBLIC_SITE_URL;
  const publisher = new URL(site).hostname.replace(/^www\./, "");
  const manifest = {
    entries: [
      {
        identifier: `urn:air:${publisher}:site:llms`,
        displayName: "Launchevo guide for AI assistants (llms.txt)",
        type: "text/markdown",
        url: `${site}/llms.txt`,
        representativeQueries: [
          "What is Launchevo and how does the weekly launch board work?",
          "Which new software products launched on Launchevo this week?",
          "How much does it cost to launch a product on Launchevo?",
        ],
      },
      {
        identifier: `urn:air:${publisher}:site:llms-full`,
        displayName: "Launchevo full text guide (llms-full.txt)",
        type: "text/markdown",
        url: `${site}/llms-full.txt`,
        representativeQueries: ["Which startup programs give free credits?", "What do the products on Launchevo do?"],
      },
      {
        identifier: `urn:air:${publisher}:site:facts`,
        displayName: "Launchevo company facts and prices (JSON)",
        type: "application/json",
        url: `${site}/facts.json`,
        representativeQueries: ["Who runs Launchevo and how do I contact them?", "What does a Premium listing on Launchevo cost?"],
      },
      {
        identifier: `urn:air:${publisher}:site:sitemap`,
        displayName: "Launchevo sitemap of public pages",
        type: "application/xml",
        url: `${site}/sitemap.xml`,
        representativeQueries: [
          "List the public pages of Launchevo",
          "Find Launchevo product, category and tool pages",
        ],
      },
    ],
  };
  return Response.json(manifest, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
