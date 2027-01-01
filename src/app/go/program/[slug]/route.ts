import { after, NextResponse, type NextRequest } from "next/server";
import { getProgram } from "@/lib/programs-data";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { getVisitor } from "@/lib/track";

/**
 * /go/program/<slug> -> the program's own page, counting the click (one per visitor and day).
 * Only redirects to addresses in our own list, so it can't be used as an open redirect.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/go/program/[slug]">) {
  const program = getProgram((await params).slug);
  if (!program) return NextResponse.redirect(new URL("/startup-programs", request.url));

  // The redirect always works; a scripted flood only stops being counted.
  const visitor = allowRequest(`program:${clientIp(request.headers)}`, 30, 60_000) ? await getVisitor() : null;
  if (visitor) after(() => countClick(program.slug, visitor));
  return NextResponse.redirect(program.url, { status: 302, headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
}

async function countClick(program: string, visitor: string) {
  try {
    const { error } = await createAdminClient().from("program_clicks").upsert({ program, visitor }, { onConflict: "day,program,visitor", ignoreDuplicates: true });
    if (error && error.code !== "PGRST205") console.error("[program.click]", error.code, error.message); // PGRST205: migration 0046 not run yet
  } catch (e) {
    console.error("[program.click]", e); // counting must never break the link
  }
}
