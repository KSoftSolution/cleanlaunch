import { baseHost } from "@/lib/directories";
import { getDirectory } from "@/lib/directories-data";
import { cacheLife } from "next/cache";
import { safeFetch } from "@/lib/safe-fetch";

/**
 * GET /api/directory-icon/<slug> → the directory's own favicon, served from our domain.
 * - Only for directories in our list, so it can't be used to fetch arbitrary sites.
 * - Visitors' browsers never contact a third party (no IP leak, CSP stays "self").
 * - Raster images only (no SVG, which could carry script), size-capped.
 * - Cached on the server too (a week; misses for a few hours), so Google is asked once per icon, not per visit:
 *   its favicon service can take seconds to answer.
 * - On any failure: 404, and the board shows the flight-code tile instead.
 */
const RASTER = /^image\/(png|x-icon|vnd\.microsoft\.icon|jpeg|webp|gif)$/;

const notFound = () => new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" } });

export async function GET(_request: Request, { params }: RouteContext<"/api/directory-icon/[slug]">) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{2,60}$/.test(slug)) return notFound();
  const dir = await getDirectory(slug);
  const host = dir && baseHost(dir.url);
  if (!host) return notFound();

  const icon = await fetchIcon(host);
  if (!icon) return notFound();
  return new Response(Buffer.from(icon.data, "base64"), {
    headers: {
      "Content-Type": icon.type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}

/** One server-side fetch per host, shared by every visitor. Returns null (cached briefly) when there's no usable icon. */
async function fetchIcon(host: string): Promise<{ type: string; data: string } | null> {
  "use cache";
  cacheLife("weeks");
  try {
    const res = await safeFetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`, {
      accept: "image/png,image/*;q=0.8",
      maxBytes: 100 * 1024,
      timeoutMs: 6000, // once a week per icon, so a slow answer is fine
      maxRedirects: 3,
    });
    const type = String(res.headers["content-type"] ?? "").split(";")[0].trim().toLowerCase();
    if (res.status !== 200 || !RASTER.test(type) || res.body.length === 0 || res.body.length >= 100 * 1024) {
      cacheLife("hours");
      return null;
    }
    return { type, data: Buffer.from(res.body).toString("base64") };
  } catch {
    cacheLife("hours"); // timeout / network: try again later, not on every request
    return null;
  }
}