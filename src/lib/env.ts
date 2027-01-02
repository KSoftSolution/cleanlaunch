/**
 * Public env, safe in the browser. Checked once at import so a misconfigured
 * deploy fails fast instead of failing at random later.
 * Plain checks, no zod: this file is in every page's browser bundle, and zod is large and needs eval, which our CSP blocks.
 * Note: NEXT_PUBLIC_* must be referenced literally so Next can inline them.
 */
function webUrl(name: string, value: string | undefined): string {
  if (!value || !URL.canParse(value)) throw new Error(`${name} is missing or is not a valid URL`);
  return value;
}

function text(name: string, value: string | undefined, min: number): string {
  if (!value || value.length < min) throw new Error(`${name} is missing or too short`);
  return value;
}

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: webUrl("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: text("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, 20),
  // No trailing slash: every link is built as `${site}/path`, and "https://x.com/" would give "//path".
  NEXT_PUBLIC_SITE_URL: webUrl("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
};
