/** "We submit for you" packages (migration 0026). Client-safe: types and labels. */
export type DirectoryPlan = {
  id: string; name: string; blurb: string | null; directory_count: number; social_count: number; backlink_count: number; price_cents: number; delivery_days: number;
};
export type AdminDirectoryPlan = DirectoryPlan & { is_active: boolean; sort_order: number; updated_at: string };

export type OrderStatus = "pending" | "paid" | "in_progress" | "done" | "refunded" | "failed";
export type ItemStatus = "queued" | "submitted" | "live" | "rejected";

export const ORDER_LABEL: Record<OrderStatus, string> = {
  pending: "Awaiting payment", paid: "Paid, starting soon", in_progress: "Submitting", done: "Done", refunded: "Refunded", failed: "Payment failed",
};
export type TaskKind = "social" | "backlink";
export type TaskStatus = "queued" | "in_progress" | "done" | "rejected";
export const TASK_LABEL: Record<TaskStatus, string> = { queued: "Queued", in_progress: "Working on it", done: "Done", rejected: "Not possible" };
export const KIND_LABEL: Record<TaskKind, string> = { social: "Social profile", backlink: "Backlink" };
export type GrowthTarget = { id: string; kind: TaskKind; name: string; url: string | null; note: string | null; is_active: boolean; sort_order: number };

/** "60 directories · 5 social profiles · 10 backlinks" (zero parts left out). */
export function planParts(p: Pick<DirectoryPlan, "directory_count" | "social_count" | "backlink_count">): string[] {
  const n = (count: number, one: string, many: string) => (count ? `${count} ${count === 1 ? one : many}` : null);
  return [n(p.directory_count, "directory", "directories"), n(p.social_count, "social profile", "social profiles"), n(p.backlink_count, "backlink", "backlinks")].filter((x): x is string => !!x);
}

export const ITEM_LABEL: Record<ItemStatus, string> = { queued: "Queued", submitted: "Submitted", live: "Live", rejected: "Rejected" };

export const PLAN_COLUMNS = "id, name, blurb, directory_count, social_count, backlink_count, price_cents, delivery_days";
/** Before migration 0027 the count columns don't exist yet. */
export const PLAN_COLUMNS_V1 = "id, name, blurb, directory_count, price_cents, delivery_days";
