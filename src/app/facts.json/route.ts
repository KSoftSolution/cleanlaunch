import { connection } from "next/server";
import { buildFacts } from "@/lib/site-guide";

/** Key facts about Launchevo for machines. Same data as the public pages. */
export async function GET() {
  await connection();
  return Response.json(await buildFacts(), { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=600" } });
}
