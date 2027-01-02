"use client";

import { useActionState, useState } from "react";
import { setProductCategory, type ReviewState } from "@/app/admin/actions";
import { MAX_CUSTOM_CATEGORY, OTHER_CATEGORY } from "@/lib/categories";
import type { Category } from "@/lib/types";

/** File a product under a category, or make a new category (prefilled with the name the maker asked for). */
export function CategoryForm({ productId, categories, current, requested }: { productId: string; categories: Category[]; current: number | null; requested: string | null }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(setProductCategory, {});
  const [choice, setChoice] = useState(requested ? OTHER_CATEGORY : current ? String(current) : "");
  const [name, setName] = useState(requested ?? "");
  const unchanged = !requested && choice === String(current ?? "");

  return (
    <form action={action} style={{ display: "grid", gap: "var(--space-2)", justifyItems: "start" }}>
      <input type="hidden" name="id" value={productId} />
      {requested && <span>The maker asked for a new one: <strong className="ugc">{requested}</strong></span>}
      <span style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
        <select name="category_id" aria-label="Category" className="input" style={{ width: "auto" }} value={choice} onChange={(e) => setChoice(e.target.value)} required>
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          <option value={OTHER_CATEGORY}>+ Create a new category</option>
        </select>
        {choice === OTHER_CATEGORY && (
          <input name="new_name" aria-label="New category name" className="input" style={{ width: "auto" }} value={name} onChange={(e) => setName(e.target.value)}
            required minLength={2} maxLength={MAX_CUSTOM_CATEGORY} placeholder="New category name" />
        )}
        <button className="btn btn-ghost btn-sm" disabled={pending || unchanged}>{pending ? "Saving…" : choice === OTHER_CATEGORY ? "Create and use" : "Save category"}</button>
      </span>
      {choice === OTHER_CATEGORY && <small className="muted">It becomes a public category for everyone.</small>}
      {state.error && <small role="alert" style={{ color: "var(--danger)" }}>{state.error}</small>}
    </form>
  );
}
