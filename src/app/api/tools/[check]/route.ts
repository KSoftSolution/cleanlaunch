import type { NextRequest } from "next/server";
import { allowRequest } from "@/lib/rate-limit";
import { CHECKS, CheckError } from "@/lib/tools/run-checks";

// Page (8 s) + image or root files (6 s), with headroom.
export const maxDuration = 20;

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * GET /api/tools/<site|preview|redirects|email>?q=example.com → report for the free tools.
 * Public data. The CDN keeps each answer for a minute, so a popular or repeated check never
 * reaches the function; short enough that a fix shows up on the next try.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/api/tools/[check]">) {
  const { check } = await params;
  if (!Object.hasOwn(CHECKS, check)) return fail(404, "Unknown check.");
  // Only our own pages may use this endpoint from a browser.
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail(403, "Not allowed.");

  const input = request.nextUrl.searchParams.get("q") ?? "";
  if (!input.trim() || input.length > 500) return fail(400, "Enter a website address, like example.com.");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowRequest(`tools:${ip}`, 20, 60_000)) return fail(429, "That's a lot of checks. Please wait a minute and try again.");

  try {
    const report = await CHECKS[check as keyof typeof CHECKS](input);
    return Response.json({ ok: true, report }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
  } catch (err) {
    if (err instanceof CheckError) return fail(422, err.message);
    console.error("[tools]", check, err);
    return fail(500, "Something went wrong on our side. Please try again.");
  }
}
