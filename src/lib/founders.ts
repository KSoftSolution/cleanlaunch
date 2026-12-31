import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { todayUTC } from "@/lib/format";
import { NEW_SOCIAL_KEYS, SOCIALS, type SocialLinks } from "@/lib/socials";
import { publicDb } from "@/lib/supabase/public";

export type Founder = {
  username: string;
  name: string;
  headline: string | null;
  location: string | null;
  avatar: string | null;
  /** Only the links they filled in. */
  links: SocialLinks;
  upvotes: number;
  /** Day of their latest launch, YYYY-MM-DD. */
  latest: string;
  /** Live launches, most upvoted first. */
  launches: { slug: string; name: string; logo: string | null }[];
};

type Row = {
  slug: string; name: string; logo_url: string | null; upvote_count: number; launch_date: string;
  maker: { username: string | null; full_name: string | null; headline?: string | null; location?: string | null; avatar_url: string | null; banned: boolean } & SocialLinks | null;
};

const PAGE = 1000; // rows the database API returns at most per request
const MAX_PAGES = 10;

/**
 * Everyone with a live launch and a public profile, most upvoted first. The same for every visitor, so it is cached;
 * votes and approvals clear the board tag, profile edits clear everything.
 */
export async function getFounders(): Promise<Founder[]> {
  "use cache";
  cacheTag(TAGS.board);
  cacheLife("catalog");
  const today = todayUTC(); // scheduled launches stay hidden until their day
  const rows: Row[] = [];
  const all = SOCIALS.map((s) => s.key);
  let links: string[] = all;
  for (let page = 0; page < MAX_PAGES; page++) {
    const read = () => publicDb
      .from("products")
      .select(`slug, name, logo_url, upvote_count, launch_date, maker:profiles!products_maker_id_fkey(username, full_name, headline, location, avatar_url, banned, ${links.join(", ")})`)
      .eq("status", "approved").lte("launch_date", today)
      .order("upvote_count", { ascending: false }).order("id")
      .range(page * PAGE, (page + 1) * PAGE - 1);
    let { data, error } = await read();
    if (error?.code === "42703" && links === all) { // before migration 0045
      links = all.filter((k) => !(NEW_SOCIAL_KEYS as readonly string[]).includes(k));
      ({ data, error } = await read());
    }
    if (error) throw error;
    rows.push(...(data as unknown as Row[]));
    if (!data || data.length < PAGE) break;
  }

  const founders = new Map<string, Founder>();
  for (const { maker, ...p } of rows) {
    if (!maker?.username || maker.banned) continue; // without a username there is no page to open
    let f = founders.get(maker.username);
    if (!f) {
      f = { username: maker.username, name: maker.full_name?.trim() || `@${maker.username}`, headline: maker.headline ?? null, location: maker.location ?? null, avatar: maker.avatar_url, links: Object.fromEntries(SOCIALS.flatMap(({ key }) => (maker[key] ? [[key, maker[key]]] : []))), upvotes: 0, latest: p.launch_date, launches: [] };
      founders.set(maker.username, f);
    }
    f.upvotes += p.upvote_count;
    if (p.launch_date > f.latest) f.latest = p.launch_date;
    f.launches.push({ slug: p.slug, name: p.name, logo: p.logo_url });
  }
  return [...founders.values()].sort((a, b) => b.upvotes - a.upvotes || b.launches.length - a.launches.length || a.name.localeCompare(b.name));
}
