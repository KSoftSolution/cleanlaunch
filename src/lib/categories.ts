import type { Category } from "@/lib/types";

/** The value of "Other" in the category list: the maker types a name and an admin files it during review. */
export const OTHER_CATEGORY = "other";
export const MAX_CUSTOM_CATEGORY = 40;

/**
 * Other names people use for a category. They stop "Fintech" from becoming a second Finance, and let a
 * search for "fintech" find Finance products. Whole phrases only. Loaded in the browser: keep it short.
 */
const ALIASES: Record<string, string[]> = {
  ai: ["artificial intelligence", "ai tools", "ai agents", "machine learning", "ml", "llm", "genai", "generative ai", "chatbot", "chatbots"],
  productivity: ["task management", "project management", "notes", "calendar", "time tracking", "to do", "todo"],
  marketing: ["seo", "growth", "advertising", "ads", "email marketing", "digital marketing", "affiliate"],
  "developer-tools": ["dev tools", "devtools", "developer", "developers", "development", "programming", "coding", "api", "apis", "devops", "sdk"],
  design: ["ui", "ux", "ui ux", "graphic design", "web design", "graphics"],
  finance: ["fintech", "accounting", "payments", "invoicing", "billing", "banking", "crypto", "investing", "tax", "insurance"],
  agriculture: ["agritech", "agtech", "farming", "farm"],
  analytics: ["data", "data analytics", "business intelligence", "bi", "reporting", "metrics"],
  automation: ["workflow", "workflows", "workflow automation", "integrations", "rpa"],
  communication: ["messaging", "chat", "team chat", "video calls", "email"],
  community: ["communities", "forum", "forums", "social network", "networking"],
  "customer-support": ["support", "help desk", "helpdesk", "customer service", "live chat", "customer success"],
  ecommerce: ["online store", "online shop", "shopping", "retail", "shopify", "marketplace", "dropshipping"],
  education: ["edtech", "learning", "e learning", "elearning", "courses", "online courses", "training", "school", "teaching"],
  events: ["event management", "ticketing", "tickets", "webinars", "conferences", "weddings"],
  "fashion-beauty": ["fashion", "beauty", "clothing", "apparel", "cosmetics", "skincare", "personal care"],
  "food-drink": ["food", "drinks", "foodtech", "restaurant", "restaurants", "recipes", "cooking", "grocery"],
  games: ["gaming", "game", "video games", "esports"],
  hardware: ["iot", "internet of things", "electronics", "devices", "gadgets", "robotics", "wearables"],
  "health-fitness": ["health", "fitness", "healthcare", "healthtech", "medical", "wellness", "mental health", "sports", "nutrition"],
  "home-living": ["home", "household", "cleaning", "laundry", "furniture", "smart home", "interior design", "home decor"],
  "hr-recruiting": ["hr", "human resources", "recruiting", "recruitment", "hiring", "jobs", "careers", "payroll"],
  legal: ["legaltech", "law", "lawyers", "contracts", "compliance"],
  "no-code": ["nocode", "low code", "lowcode", "website builder", "app builder"],
  operations: ["field work", "field service", "field tracking", "logistics", "inventory", "supply chain", "delivery", "fleet", "erp"],
  "real-estate": ["proptech", "property", "properties", "housing", "rentals", "construction"],
  "sales-crm": ["sales", "crm", "leads", "lead generation", "outreach", "prospecting"],
  security: ["privacy", "cybersecurity", "cyber security", "data protection", "authentication", "vpn", "fraud prevention"],
  "social-media": ["social", "instagram", "tiktok", "influencer", "influencers", "creators", "creator tools", "link in bio"],
  sustainability: ["climate", "climate tech", "green tech", "greentech", "cleantech", "clean energy", "eco friendly", "environment", "recycling"],
  travel: ["tourism", "trips", "hotels", "flights", "hospitality", "maps"],
  "video-audio": ["video", "audio", "music", "podcast", "podcasts", "streaming", "video editing", "photography", "photo"],
  "writing-content": ["writing", "content", "blogging", "copywriting", "publishing", "books", "newsletters", "translation", "news"],
};

/** Words that add nothing to a category name: "marketing tools" means Marketing. */
const FILLER = /\b(and|apps?|best|new|for|the|tools?|software|products?|platforms?|category|categories|saas|startups?)\b/g;

const plain = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
const core = (s: string) => plain(s).replace(FILLER, " ").trim().replace(/\s+/g, " ");

function namesOf(c: Pick<Category, "slug" | "name">) {
  return [plain(c.name), core(c.name), plain(c.slug), plain(c.name).replace(/ /g, ""), ...(ALIASES[c.slug] ?? [])];
}

/** The existing category a typed name means, or null when it really is a new one. */
export function sameCategory<T extends Pick<Category, "slug" | "name">>(typed: string, categories: T[]): T | null {
  const t = plain(typed);
  const c = core(typed) || t;
  if (!t) return null;
  return categories.find((x) => plain(x.name) === t) ?? categories.find((x) => namesOf(x).some((n) => n === t || n === c)) ?? null;
}

/** Categories a search term names: in full, by another name, or by the first letters while typing. */
export function matchCategories<T extends Pick<Category, "slug" | "name">>(term: string, categories: T[]): T[] {
  const t = core(term) || plain(term);
  if (t.length < 2) return [];
  const exact = categories.filter((x) => namesOf(x).includes(t));
  if (exact.length || t.length < 3) return exact;
  return categories.filter((x) => plain(x.name).split(" ").some((w, i, all) => all.slice(i).join(" ").startsWith(t)));
}

/** When the whole phrase names no category: any single word that does ("legal help for shops" finds Legal). */
export function looseCategories<T extends Pick<Category, "slug" | "name">>(term: string, categories: T[]): T[] {
  const words = new Set(core(term).split(" ").filter((w) => w.length >= 2));
  return categories.filter((x) => namesOf(x).some((n) => words.has(n)));
}
