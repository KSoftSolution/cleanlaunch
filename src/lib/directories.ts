import { z } from "zod";

/**
 * Startup directories. The list itself lives in the database (table `directories`, migration 0022)
 * and is edited from /admin/directories. This file holds only shared types, labels and validation,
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

const httpsUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => URL.canParse(v) && new URL(v).protocol === "https:" && !new URL(v).username && !new URL(v).password, "Use a full https:// link");

/** Admin form. Mirrors the DB checks in 0022, so a bad value is caught before the database is asked. */
export const directorySchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().toLowerCase().min(2, "Slug is too short").max(60).regex(SLUG_RE, "Slug: lowercase letters, numbers and dashes"),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{1,3}$/, "Code: 1 to 3 letters or numbers"),
  name: z.string().trim().min(2, "Name is too short").max(60),
  url: httpsUrl,
  category: z.enum(Object.keys(DIRECTORY_GROUPS) as [DirectoryGroup, ...DirectoryGroup[]]),
  cost: z.enum(["free", "freemium", "paid"]),
  note: z.string().trim().max(160).default(""),
  description: z.string().trim().max(1500).default(""),
  dr: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(0).max(100).nullable()),
  link_type: z.preprocess((v) => (v === "" || v == null ? null : v), z.enum(["dofollow", "nofollow", "conditional"]).nullable()),
  sort_order: z.coerce.number().int().min(0).max(100000).default(0),
  is_active: z.preprocess((v) => v === "on" || v === true, z.boolean()),
});

/** The host a directory lives on, without "www.", for matching listing links. */
export function baseHost(url: string): string | null {
  if (!URL.canParse(url)) return null;
  return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
}
