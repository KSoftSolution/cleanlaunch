import type { IconName } from "@/components/icon";

/**
 * Every free tool, in display order. This list drives the /tools page, the tool pages, their
 * metadata and structured data, the sitemap and llms.txt. To add a tool: add an entry here and its
 * component in components/tools/tool-runner.tsx (the compiler asks for it).
 */

/** Stages of the countdown to launch day. */
export const TOOL_GROUPS = {
  check: { title: "Find the problems", daysBefore: 7 },
  create: { title: "Add what's missing", daysBefore: 3 },
  launch: { title: "Get the words out", daysBefore: 1 },
} as const;

type ToolEntry = {
  slug: string;
  group: keyof typeof TOOL_GROUPS;
  icon: IconName;
  /** Short name for cards, links and the page heading. */
  name: string;
  /** One line for cards and under the heading. */
  summary: string;
  /** A short line of real output, shown next to the tool in lists. */
  sample: string;
  /** Search result title and description. */
  seo: { title: string; description: string };
  faq: readonly (readonly [question: string, answer: string])[];
  related: readonly string[];
};

export const TOOLS = [
  {
    slug: "website-checker",
    group: "check",
    icon: "gauge",
    name: "Website launch checker",
    summary: "Score your page on search, sharing, trust and AI readiness, with a fix for each gap.",
    sample: "score 92/100",
    seo: { title: "Website launch checker: free SEO and readiness score", description: "Check any page for titles, share tags, sitemap, HTTPS, structured data and llms.txt. Get a score and a clear fix for each problem. Free, no account." },
    faq: [
      ["What does the score mean?", "It is the share of checks your page passes, out of 100. Being visible to search engines, having a title and using HTTPS count the most. It measures setup, not how well you will rank."],
      ["Does it check my whole website?", "No. It reads the one page you enter, plus robots.txt, sitemap.xml and llms.txt from the same site. Check your most important pages one by one."],
      ["Why does it miss something I can see on my page?", "It reads the HTML your server sends, without running JavaScript. Many search and AI crawlers work the same way, so content that only appears later may be missed by them too."],
    ],
    related: ["link-preview-checker", "meta-tag-generator", "robots-txt-generator"],
  },
  {
    slug: "link-preview-checker",
    group: "check",
    icon: "linkCard",
    name: "Link preview checker",
    summary: "See how your link looks when someone shares it, and which tags are missing.",
    sample: "og:image missing",
    seo: { title: "Link preview checker: test your Open Graph tags", description: "Preview how your link looks on X, LinkedIn, Slack and WhatsApp. Check og:title, og:image and twitter:card tags for free." },
    faq: [
      ["What size should my share image be?", "1200 × 630 pixels works in almost every app. Keep the file under 1 MB, and keep text away from the edges because some apps crop it."],
      ["I fixed my tags, but the old preview still shows. Why?", "Apps keep a copy of the preview for hours or days. LinkedIn's Post Inspector and Facebook's Sharing Debugger can refresh theirs."],
      ["Will every app look exactly like this preview?", "No. Each app has its own layout and cuts text at a different length. The title, text and image come from the same tags everywhere."],
    ],
    related: ["meta-tag-generator", "website-checker", "utm-link-builder"],
  },
  {
    slug: "redirect-checker",
    group: "check",
    icon: "redirect",
    name: "Redirect checker",
    summary: "Follow a link hop by hop and find slow chains, wrong types and dead ends.",
    sample: "301 → 302 → 200",
    seo: { title: "Redirect checker: trace every hop of a link", description: "See each redirect between a link and its final page, with status codes and response times. Find chains, temporary redirects and broken ends." },
    faq: [
      ["What is the difference between 301 and 302?", "301 (and 308) says the page moved for good, so search engines switch to the new address. 302 (and 307) says the move is temporary, so they may keep the old one."],
      ["How many redirects are too many?", "One is fine. With two or more, send the first address straight to the final page: every hop adds a delay."],
      ["Why does the check start at http://?", "When you leave out https://, we start with http:// so you can see whether visitors are moved to the secure version."],
    ],
    related: ["website-checker", "utm-link-builder", "email-domain-checker"],
  },
  {
    slug: "email-domain-checker",
    group: "check",
    icon: "mailCheck",
    name: "Email domain checker",
    summary: "Check SPF, DKIM, DMARC and MX so your launch emails don't land in spam.",
    sample: "dmarc: p=none",
    seo: { title: "Email domain checker: SPF, DKIM, DMARC and MX", description: "Check your domain's email records and learn how to fix them, so sign-up and launch emails reach the inbox. Free, no account." },
    faq: [
      ["What do SPF, DKIM and DMARC do?", "SPF lists the servers that may send for your domain. DKIM signs each message. DMARC tells receivers what to do when both fail."],
      ["Why can't you always find my DKIM key?", "A DKIM key sits under a name your email provider chooses, and those names can't be listed. We try the common ones. Your provider's dashboard has the final answer."],
      ["Do good records guarantee the inbox?", "No. They are the entry ticket. Receivers also look at your sending history, your content and how many people mark you as spam."],
    ],
    related: ["website-checker", "launch-checklist", "redirect-checker"],
  },
  {
    slug: "meta-tag-generator",
    group: "create",
    icon: "searchResult",
    name: "Meta tag generator",
    summary: "Write your title and description, preview the search result, and copy the tags.",
    sample: "<title>Acme</title>",
    seo: { title: "Meta tag generator with search result preview", description: "Create title, description, Open Graph and X card tags with a live search preview and length guide. Copy clean HTML for your site." },
    faq: [
      ["Where do I paste the tags?", "Inside the <head> of your page. In a framework such as Next.js or Nuxt, put the same values in its metadata settings instead."],
      ["Will Google show exactly this title and description?", "Often, but not always. Google may rewrite either one when it thinks other text on your page fits the search better."],
    ],
    related: ["link-preview-checker", "faq-schema-generator", "copy-checker"],
  },
  {
    slug: "robots-txt-generator",
    group: "create",
    icon: "robot",
    name: "robots.txt generator",
    summary: "Choose what search engines and AI crawlers may read, then copy the file.",
    sample: "Disallow: /admin",
    seo: { title: "robots.txt generator with AI crawler controls", description: "Create a robots.txt file. Allow AI search while blocking AI training, hide private paths and link your sitemap." },
    faq: [
      ["Can I block AI training but stay in AI answers?", "Yes. Companies use separate crawlers for training (such as GPTBot) and for search answers (such as OAI-SearchBot). Block the first group and allow the second."],
      ["Does robots.txt keep a page private?", "No. It is a request that well-behaved crawlers follow, and anyone can read the file. Protect private pages with a login."],
      ["Where does the file go?", "At the root of your domain: https://example.com/robots.txt. Each subdomain needs its own."],
    ],
    related: ["llms-txt-generator", "website-checker", "faq-schema-generator"],
  },
  {
    slug: "llms-txt-generator",
    group: "create",
    icon: "fileSpark",
    name: "llms.txt generator",
    summary: "Give AI assistants a short guide to your product and your key pages.",
    sample: "# Acme",
    seo: { title: "llms.txt generator for AI assistants", description: "Create an llms.txt file that tells AI assistants what your product is and which pages matter. Fill in a form and copy or download it." },
    faq: [
      ["What is llms.txt?", "A short text file at the root of your site that describes it in plain language and links to key pages. It is a community proposal, described at llmstxt.org."],
      ["Do AI assistants really use it?", "Some tools read it, and none of the big ones promise to. It takes a few minutes to add, so treat it as a small extra and not as a ranking trick."],
    ],
    related: ["robots-txt-generator", "faq-schema-generator", "website-checker"],
  },
  {
    slug: "faq-schema-generator",
    group: "create",
    icon: "faq",
    name: "FAQ schema generator",
    summary: "Turn questions and answers into structured data that machines can read.",
    sample: '"FAQPage"',
    seo: { title: "FAQ schema generator: JSON-LD in one minute", description: "Turn your questions and answers into valid FAQPage JSON-LD. Copy the script tag and paste it into your page." },
    faq: [
      ["Will my FAQ show up in Google results?", "Probably not. Google shows FAQ results for very few sites, if any. The data can still help machines understand your page."],
      ["Do the questions have to be on my page?", "Yes. Only mark up questions and answers that visitors can read on the same page."],
    ],
    related: ["meta-tag-generator", "llms-txt-generator", "website-checker"],
  },
  {
    slug: "utm-link-builder",
    group: "launch",
    icon: "linkTag",
    name: "UTM link builder",
    summary: "Tag your launch links so analytics shows which post brought each visitor.",
    sample: "?utm_source=x",
    seo: { title: "UTM link builder for launch campaigns", description: "Create clean UTM links for X, LinkedIn, Reddit, newsletters and launch sites, so your analytics shows where every visitor came from." },
    faq: [
      ["Which UTM tags do I need?", "Source, medium and campaign. Source is where the link sits (linkedin), medium is the kind of channel (social), and campaign is your launch name."],
      ["Should I tag links inside my own site?", "No. An internal UTM link starts a new visit in some analytics tools and hides where the person really came from."],
    ],
    related: ["copy-checker", "launch-checklist", "redirect-checker"],
  },
  {
    slug: "copy-checker",
    group: "launch",
    icon: "textCheck",
    name: "Launch copy checker",
    summary: "Check length limits, reading level and repeated words before you post.",
    sample: "58/60 characters",
    seo: { title: "Launch copy checker: length, readability, keywords", description: "Paste a tagline, post or description. See word count, reading time, reading level, top words and which platform limits it fits." },
    faq: [
      ["Is my text saved or sent anywhere?", "No. Everything is calculated in your browser."],
      ["What reading score should I aim for?", "60 or higher reads easily for most adults. The score only fits English text, and it needs a few sentences to be useful."],
    ],
    related: ["meta-tag-generator", "utm-link-builder", "launch-checklist"],
  },
  {
    slug: "launch-checklist",
    group: "launch",
    icon: "checklist",
    name: "Launch checklist",
    summary: "Work through the steps from the week before to the week after. Progress is saved.",
    sample: "3 of 23 done",
    seo: { title: "Product launch checklist: week before to week after", description: "An interactive launch checklist for makers: site, email, listing, launch day and follow-up. Your progress is saved in your browser." },
    faq: [
      ["Where is my progress saved?", "In this browser, on this device. Nothing is sent to us, and clearing your browser data resets the list."],
      ["Which day is best for a launch?", "On CleanLaunch each board runs Monday to Sunday (UTC), so launching early in the week gives your product more days to collect upvotes."],
    ],
    related: ["website-checker", "utm-link-builder", "copy-checker"],
  },
] as const satisfies readonly ToolEntry[];

export type ToolSlug = (typeof TOOLS)[number]["slug"];
export type Tool = ToolEntry & { slug: ToolSlug };

export const getTool = (slug: string): Tool | undefined => TOOLS.find((t) => t.slug === slug);
export const relatedTools = (tool: Tool): Tool[] => tool.related.flatMap((s) => getTool(s) ?? []);
