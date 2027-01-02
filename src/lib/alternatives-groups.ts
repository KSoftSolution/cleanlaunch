/** The small part of the alternatives data the browser needs. */
export const ALT_GROUPS = {
  ai: "AI",
  work: "Docs and projects",
  chat: "Chat and meetings",
  marketing: "Marketing and analytics",
  sales: "Sales and support",
  design: "Design and media",
  dev: "Developer tools",
  files: "Files and security",
} as const;
export type AltGroup = keyof typeof ALT_GROUPS;

export const paidLogo = (slug: string) => `/alt-logos/paid/${slug}.webp`;
export const projectLogo = (key: string) => `/alt-logos/open/${key}.webp`;
