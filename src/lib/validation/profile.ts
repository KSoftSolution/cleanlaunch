import { z } from "zod";
import { MAX_INTERESTS, MIN_INTERESTS } from "@/lib/onboarding";
import { SOCIALS, cleanSocialUrl, type SocialKey } from "@/lib/socials";

const RESERVED = new Set(["admin", "root", "support", "help", "launchevo", "api", "settings", "dashboard", "login", "signup"]);

/** Empty string from a form field -> null. */
const emptyToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);

const social = (key: SocialKey) => {
  const s = SOCIALS.find((x) => x.key === key)!;
  return z.preprocess(cleanSocialUrl, z.string().max(200).regex("re" in s ? s.re : /^https:/, `Use ${s.example}`).nullable());
};

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Name is too short").max(80),
  username: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,30}$/, "3-30 characters: lowercase letters, numbers, underscores")
      .refine((u) => !RESERVED.has(u), "That username is reserved")
      .nullable(),
  ),
  bio: z.preprocess(emptyToNull, z.string().trim().max(280, "Keep your bio under 280 characters").nullable()),
  website: z.preprocess(
    (v) => { const s = emptyToNull(v); return typeof s === "string" && !/^\s*[a-z][a-z0-9+.-]*:/i.test(s) ? `https://${s.trim()}` : s; }, // "yoursite.com" is fine
    z.url({ protocol: /^https$/, message: "Enter a valid https:// URL" }).max(300).nullable(),
  ),
  headline: z.preprocess(emptyToNull, z.string().trim().max(80, "Keep it under 80 characters").nullable()),
  location: z.preprocess(emptyToNull, z.string().trim().max(60).nullable()),
  x_url: social("x_url"),
  linkedin_url: social("linkedin_url"),
  github_url: social("github_url"),
  instagram_url: social("instagram_url"),
  youtube_url: social("youtube_url"),
  facebook_url: social("facebook_url"),
  threads_url: social("threads_url"),
  tiktok_url: social("tiktok_url"),
  telegram_url: social("telegram_url"),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const onboardingSchema = z.object({
  full_name: profileSchema.shape.full_name,
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, "3-30 characters: lowercase letters, numbers, underscores")
    .refine((u) => !RESERVED.has(u), "That username is reserved"),
  persona: z.enum(["maker", "explorer", "both"], { message: "Pick what brings you here" }),
  interests: z.array(z.string().regex(/^[a-z0-9-]{1,40}$/)).min(MIN_INTERESTS, `Pick at least ${MIN_INTERESTS} topics`).max(MAX_INTERESTS),
  bio: profileSchema.shape.bio,
});
