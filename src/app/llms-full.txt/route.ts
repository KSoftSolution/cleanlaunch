import { connection } from "next/server";
import { buildLlmsFullTxt } from "@/lib/site-guide";

/** The long version of llms.txt: prices, FAQ, products, tools and programs in one text file. */
export async function GET() {
  await connection();
  return new Response(await buildLlmsFullTxt(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=600" },
  });
}
