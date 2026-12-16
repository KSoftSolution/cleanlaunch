/** Shapes shared by the check API (server) and the tool UIs (client). No runtime dependencies. */

export type CheckStatus = "pass" | "warn" | "fail";
export type CheckItem = { id: string; group: string; label: string; status: CheckStatus; detail: string; fix?: string };

export type SiteReport = { url: string; score: number; items: CheckItem[] };
export type PreviewReport = {
  url: string;
  host: string;
  title: string;
  description: string;
  /** Absolute og:image URL, and the image itself when it is a PNG, JPEG or WebP under 1 MB. */
  imageUrl?: string;
  imageData?: string;
  largeCard: boolean;
  items: CheckItem[];
};
export type RedirectReport = { hops: { url: string; status: number; ms: number }[]; stoppedBy?: string; items: CheckItem[] };
export type EmailReport = { domain: string; items: CheckItem[]; records: { name: string; type: string; value: string }[] };

export type Reports = { site: SiteReport; preview: PreviewReport; redirects: RedirectReport; email: EmailReport };
export type CheckName = keyof Reports;
export type CheckResponse<K extends CheckName> = { ok: true; report: Reports[K] } | { ok: false; error: string };

/**
 * Visitors type "example.com", "https://example.com/x" or paste with spaces. Returns an absolute
 * http(s) URL, or null when it cannot be a public website.
 */
export function toWebUrl(input: string, defaultScheme: "https" | "http" = "https"): URL | null {
  const raw = input.trim();
  if (!raw || raw.length > 500) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `${defaultScheme}://${raw}`;
  if (!URL.canParse(withScheme)) return null;
  const url = new URL(withScheme);
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!/\.[a-z0-9-]{2,}\.?$/i.test(url.hostname)) return null;
  url.hash = "";
  return url;
}

/** "Jane <jane@mail.example.com>", an address, a URL or a bare domain → the domain. */
export function toDomain(input: string): string | null {
  const raw = input.trim().replace(/>$/, "");
  const url = toWebUrl(raw.includes("@") ? raw.slice(raw.lastIndexOf("@") + 1) : raw);
  const host = url?.hostname.replace(/^www\./, "").replace(/\.$/, "");
  return host && /[a-z]/i.test(host.slice(host.lastIndexOf(".") + 1)) ? host : null;
}
