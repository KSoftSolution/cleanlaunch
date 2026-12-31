import type { IconName } from "@/components/icon";

/**
 * Every link a founder can add, in the order it is shown. One list for the settings form, its validation, the
 * database columns and the icons, so adding a network means one line here and one column in a migration.
 */
export const SOCIALS = [
  { key: "website", label: "Website", icon: "globe", example: "https://yoursite.com" },
  { key: "linkedin_url", label: "LinkedIn", icon: "linkedin", example: "https://linkedin.com/in/yourname", re: /^https:\/\/([a-z]+\.)?linkedin\.com\/(in|company)\/[^/?#\s]+\/?$/ },
  { key: "x_url", label: "X (Twitter)", icon: "xLogo", example: "https://x.com/yourname", re: /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/?$/ },
  { key: "instagram_url", label: "Instagram", icon: "instagram", example: "https://instagram.com/yourname", re: /^https:\/\/instagram\.com\/[A-Za-z0-9_.]{1,30}\/?$/ },
  { key: "youtube_url", label: "YouTube", icon: "youtube", example: "https://youtube.com/@yourname", re: /^https:\/\/youtube\.com\/(@|channel\/|c\/|user\/)[^/?#\s]{1,100}\/?$/ },
  { key: "facebook_url", label: "Facebook", icon: "facebook", example: "https://facebook.com/yourname", re: /^https:\/\/facebook\.com\/(profile\.php\?id=\d{5,20}|[A-Za-z0-9.-]{2,80}\/?)$/ },
  { key: "threads_url", label: "Threads", icon: "threads", example: "https://threads.com/@yourname", re: /^https:\/\/threads\.(net|com)\/@[A-Za-z0-9_.]{1,30}\/?$/ },
  { key: "tiktok_url", label: "TikTok", icon: "tiktok", example: "https://tiktok.com/@yourname", re: /^https:\/\/tiktok\.com\/@[A-Za-z0-9_.]{2,30}\/?$/ },
  { key: "telegram_url", label: "Telegram", icon: "telegram", example: "https://t.me/yourname", re: /^https:\/\/t\.me\/[A-Za-z0-9_]{4,32}\/?$/ },
  { key: "github_url", label: "GitHub", icon: "github", example: "https://github.com/yourname", re: /^https:\/\/github\.com\/[A-Za-z0-9-]{1,39}\/?$/ },
] as const satisfies readonly { key: string; label: string; icon: IconName; example: string; re?: RegExp }[];

export type SocialKey = (typeof SOCIALS)[number]["key"];
export type SocialLinks = { [K in SocialKey]?: string | null };

/** Columns added by migration 0045. Reads and saves fall back to the older ones until it has run. */
export const NEW_SOCIAL_KEYS = ["instagram_url", "youtube_url", "facebook_url", "threads_url", "tiktok_url", "telegram_url"] as const satisfies readonly SocialKey[];

/** The links someone has filled in. Only https ones: these end up in an href. */
export function socialsOf(p: SocialLinks) {
  return SOCIALS.flatMap(({ key, label, icon }) => {
    const href = p[key];
    return href?.startsWith("https://") ? [{ key, label, icon, href }] : [];
  });
}

/** What people paste from an app ("www.instagram.com/me?igsh=…") -> the plain profile address. */
export function cleanSocialUrl(v: unknown): unknown {
  if (typeof v !== "string") return v;
  let s = v.trim();
  if (!s) return null;
  s = s.replace(/^http:\/\//i, "https://");
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  s = s.replace(/^https:\/\/(?:(?:www|m)\.)?([^/?#]+)/i, (_, host: string) => `https://${host.toLowerCase()}`);
  return /^https:\/\/facebook\.com\/profile\.php\?/.test(s) ? s.replace(/\?.*?\b(id=\d+).*$/, "?$1") : s.replace(/[?#].*$/, "");
}
