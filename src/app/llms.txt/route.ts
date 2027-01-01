import { connection } from "next/server";
import { isPrelaunch } from "@/lib/prelaunch-gate";
import { env } from "@/lib/env";
import { buildLlmsTxt } from "@/lib/site-guide";

/** https://llmstxt.org: a concise markdown guide so AI assistants can understand and cite the site. */
export async function GET() {
  await connection(); // decided per request: the prelaunch switch can flip at any time
  return new Response((await isPrelaunch(true)) ? prelaunchLlmsTxt() : await buildLlmsTxt(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=600" },
  });
}

/** Before launch only the waitlist and info pages open, so point AI assistants there (no links that redirect). */
function prelaunchLlmsTxt() {
  const site = env.NEXT_PUBLIC_SITE_URL;
  return `# Launchevo

> Launchevo is a weekly launch board for new software, launching soon. Makers will launch for free and collect upvotes, reviews and feedback from early adopters; every product gets a permanent, SEO-ready page. Right now people can join the waitlist for early access.

## Key pages
- [Join the waitlist](${site}/launch): early access, and move up the list by inviting friends
- [About](${site}/about): what Launchevo is and who builds it
- [FAQ](${site}/faq): how the weekly board works, what it costs, how reviews work
- [Contact](${site}/contact): questions about launching, payments or partnerships

## How launching will work
1. Submit a product (free). A human reviews it within 24 hours.
2. It launches on a chosen day and competes on that ISO week's board (Monday–Sunday, UTC) by upvotes.
3. The page stays live forever with reviews, discussion and screenshots.

## Policies
- [Privacy policy](${site}/privacy)
- [Terms of service](${site}/terms)
- [Refund and cancellation policy](${site}/refund-policy)
- [Delivery policy](${site}/shipping-policy)
`;
}
