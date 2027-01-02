/**
 * Startup directories. The list itself lives in the database (table `directories`, migration 0022)
 * and is edited from /admin/directories. This file holds only shared types and labels (validation: lib/validation/directory.ts),
 * so client and server code agree on them.
 */

export const DIRECTORY_GROUPS = {
  launch: "Launch platforms",
  directory: "Software directories",
  ai: "AI directories",
  review: "Review sites",
  community: "Communities",
} as const;

export type DirectoryGroup = keyof typeof DIRECTORY_GROUPS;
export type DirectoryCost = "free" | "freemium" | "paid";

export const COST_LABEL: Record<DirectoryCost, string> = { free: "Free", freemium: "Free + paid", paid: "Paid" };

export type LinkType = "dofollow" | "nofollow" | "conditional";
export const LINK_LABEL: Record<LinkType, string> = { dofollow: "Dofollow", nofollow: "Nofollow", conditional: "Conditional" };

export type Directory = {
  id: string;
  slug: string;
  /** One to three letters, shown like a flight code. */
  code: string;
  name: string;
  url: string;
  category: DirectoryGroup;
  cost: DirectoryCost;
  note: string;
  description: string;
  /** Domain rating, entered by an admin. Optional. */
  dr: number | null;
  /** Null until an admin has checked it. */
  link_type: LinkType | null;
};

export type AdminDirectory = Directory & { is_active: boolean; sort_order: number; updated_at: string; submissions: number };

export const DIRECTORY_COLUMNS = "id, slug, code, name, url, category, cost, note, description, dr, link_type";

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The host a directory lives on, without "www.", for matching listing links. */
export function baseHost(url: string): string | null {
  if (!URL.canParse(url)) return null;
  return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
}
