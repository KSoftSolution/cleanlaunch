import { z } from "zod";
import { DIRECTORY_GROUPS, SLUG_RE, type DirectoryGroup } from "@/lib/directories";

/** Checks for directories and the "We submit for you" service. Server only in practice: zod must not reach the browser bundle. */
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

/** What the maker fills in before paying. Same limits as the DB checks. */
export const briefSchema = z.object({
  planId: z.uuid(),
  /** The maker's Launchevo product this order is for; empty = a site not listed here. Ownership is checked on the server. */
  productId: z.union([z.literal(""), z.uuid()]).optional().transform((v) => v || null),
  productName: z.string().trim().min(2, "Product name is too short").max(60),
  productUrl: z.url({ protocol: /^https$/, message: "Use a full https:// link" }).max(200),
  tagline: z.string().trim().min(5, "Tagline is too short").max(60),
  description: z.string().trim().min(20, "Write at least 20 characters").max(500),
  contactEmail: z.union([z.literal(""), z.email("Enter a valid email").max(254)]).optional(), // empty = the account email
  notes: z.string().trim().max(500).optional().transform((v) => v || null),
  /** Directories (slugs) the maker doesn't want; the next ones in line take their place. Checked against the live list on the server. */
  skip: z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(60)).max(500).optional().default([]),
});
export type Brief = z.input<typeof briefSchema>;

/** Admin form for a package. Prices are typed in rupees and stored in paise. */
export const planSchema = z.object({
  id: z.preprocess((v) => (v === "" ? undefined : v), z.uuid().optional()),
  name: z.string().trim().min(2).max(60),
  blurb: z.string().trim().max(200).transform((v) => v || null),
  directory_count: z.coerce.number().int().min(0).max(500),
  social_count: z.coerce.number().int().min(0).max(50).default(0),
  backlink_count: z.coerce.number().int().min(0).max(200).default(0),
  price: z.coerce.number().min(1, "Price must be at least 1").max(1_000_000),
  delivery_days: z.coerce.number().int().min(1).max(90),
  sort_order: z.coerce.number().int().min(-999).max(999).default(0),
  is_active: z.preprocess((v) => v === "on" || v === "1" || v === true, z.boolean()),
}).refine((p) => p.directory_count + p.social_count + p.backlink_count > 0, "Add at least one directory, social profile or backlink");

export const targetSchema = z.object({
  kind: z.enum(["social", "backlink"]),
  name: z.string().trim().min(2).max(60),
  url: z.preprocess((v) => (v === "" ? null : v), z.url({ protocol: /^https$/ }).max(200).nullable()),
  note: z.string().trim().max(200).transform((v) => v || null),
});
