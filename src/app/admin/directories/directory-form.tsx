"use client";

import { startTransition, useActionState } from "react";
import { saveDirectory, type DirectoryState } from "@/app/admin/actions";
import { Icon } from "@/components/icon";
import { COST_LABEL, DIRECTORY_GROUPS, LINK_LABEL, type AdminDirectory } from "@/lib/directories";
import styles from "./directories.module.css";

/** Add or edit one directory. Field limits mirror migration 0022; the server validates again. */
export function DirectoryForm({ dir }: { dir?: AdminDirectory }) {
  const [state, action, pending] = useActionState<DirectoryState, FormData>(saveDirectory, {});
  const id = dir?.id ?? "new";

  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        // Dispatched by hand: a form `action` would reset the fields, losing input when the server reports an error.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {dir && <input type="hidden" name="id" value={dir.id} />}
      {dir && <input type="hidden" name="updated_at" value={dir.updated_at} />}

      <div className={styles.grid}>
        <label className={styles.wide}>
          Name
          <input name="name" className="input" required minLength={2} maxLength={60} defaultValue={dir?.name} placeholder="Product Hunt" />
        </label>
        <label>
          Slug
          <input name="slug" className="input" required minLength={2} maxLength={60} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={dir?.slug} placeholder="product-hunt" />
          <small>Used in the page link: /directories/slug</small>
        </label>
        <label>
          Code
          <input name="code" className="input" required maxLength={3} pattern="[A-Za-z0-9]{1,3}" defaultValue={dir?.code} placeholder="PH" />
          <small>1 to 3 letters for the board tile</small>
        </label>
        <label className={styles.wide}>
          Submit link
          <input name="url" type="url" className="input" required maxLength={300} pattern="https://.*" defaultValue={dir?.url} placeholder="https://www.producthunt.com/posts/new" />
        </label>
        <label>
          Type
          <select name="category" className="input" defaultValue={dir?.category ?? "launch"}>
            {Object.entries(DIRECTORY_GROUPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>
          Price
          <select name="cost" className="input" defaultValue={dir?.cost ?? "free"}>
            {Object.entries(COST_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>
          Link type
          <select name="link_type" className="input" defaultValue={dir?.link_type ?? ""}>
            <option value="">Not checked yet</option>
            {Object.entries(LINK_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <small>Only set it after you have checked the site</small>
        </label>
        <label>
          DR (optional)
          <input name="dr" type="number" className="input" min={0} max={100} step={1} inputMode="numeric" defaultValue={dir?.dr ?? ""} />
          <small>Domain rating, 0 to 100</small>
        </label>
        <label>
          Order
          <input name="sort_order" type="number" className="input" min={0} max={100000} step={1} inputMode="numeric" defaultValue={dir?.sort_order ?? 1000} />
          <small>Lower shows first</small>
        </label>
        <label className={styles.wide}>
          Tip (shown on the board)
          <input name="note" className="input" maxLength={160} defaultValue={dir?.note} placeholder="One practical tip for makers" />
        </label>
        <label className={styles.wide}>
          About (shown on its own page, optional)
          <textarea name="description" className="input" rows={4} maxLength={1500} defaultValue={dir?.description} />
        </label>
        <label className={styles.check}>
          <input type="checkbox" name="is_active" defaultChecked={dir?.is_active ?? true} />
          Show on the site
        </label>
      </div>

      <div className={styles.foot}>
        <button className="btn btn-primary btn-sm" disabled={pending}>
          <Icon name={dir ? "check" : "plus"} size={14} />
          {pending ? "Saving…" : dir ? "Save changes" : "Add directory"}
        </button>
        {state.error && !pending && <span role="alert" className={styles.err} id={`err-${id}`}>{state.error}</span>}
        {state.ok && !pending && <span role="status" className={styles.ok}>{state.ok}</span>}
      </div>
    </form>
  );
}
