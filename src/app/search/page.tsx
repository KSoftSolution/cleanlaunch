import type { Metadata } from "next";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { getUpvotedIds } from "@/lib/products";
import { searchProductCards } from "@/lib/search";
import { EmptyState, ProductCard, ProductList } from "@/components/product-card";

// Per-visitor page (session, search query or one-time token): rendered per request, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";

  const [user, { results, categories }] = await Promise.all([getUser(), q ? searchProductCards(q) : Promise.resolve({ results: [], categories: [] })]);
  const upvoted = await getUpvotedIds(user?.id, results.map((p) => p.id));

  return (
    <div className="container page" style={{ maxWidth: 860 }}>
      <h1 className="sr-only">Search products</h1>
      {/* Plain GET form: works without JavaScript, shareable URLs. */}
      <form action="/search" role="search" style={{ display: "flex", gap: "var(--space-2)" }}>
        <label htmlFor="q" className="sr-only">Search products</label>
        <input id="q" name="q" type="search" className="input" defaultValue={q} placeholder="Search products…"
          autoFocus minLength={2} maxLength={80} />
        <button className="btn btn-primary">Search</button>
      </form>

      {q && (
        <p className="muted">
          {results.length} result{results.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo;
        </p>
      )}
      {categories.length > 0 && (
        <nav className="chip-row" aria-label="Matching categories">
          {categories.map((c) => <Link key={c.slug} href={`/launches/${c.slug}`} className="chip">All in {c.name} <span className="muted">{c.count}</span></Link>)}
        </nav>
      )}

      {q && results.length === 0 ? (
        <EmptyState
          icon="search"
          title="No matches"
          text="Try a topic instead, like email, payments or analytics, or browse all launches."
          action={<Link href="/launches" className="btn btn-ghost">Browse launches</Link>}
        />
      ) : (
        <ProductList>
          {results.map((p) => (
            <ProductCard key={p.id} product={p} upvoted={upvoted.has(p.id)} isAuthed={!!user} />
          ))}
        </ProductList>
      )}
    </div>
  );
}