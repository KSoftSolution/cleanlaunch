import "server-only";
import { cacheLife, cacheTag, revalidatePath } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { publicDb } from "@/lib/supabase/public";
import { createAdminClient } from "@/lib/supabase/admin";
import { alertAdmin, notifyUser } from "@/lib/notify";
import { formatMoney } from "@/lib/format";
import { PLAN_COLUMNS, PLAN_COLUMNS_V1, planParts, type DirectoryPlan } from "@/lib/directory-service";

/** Active packages for the public page. Cached for everyone; admin edits expire the tag. */
export async function getDirectoryPlans(): Promise<DirectoryPlan[]> {
  "use cache";
  cacheTag(TAGS.directoryPlans);
  cacheLife("hours");
  const run = (cols: string) =>
    publicDb.from("directory_plans").select(cols).eq("is_active", true).order("sort_order", { ascending: true }).order("price_cents", { ascending: true }).limit(12);
  let { data, error } = await run(PLAN_COLUMNS);
  if (error?.code === "42703") ({ data, error } = await run(PLAN_COLUMNS_V1)); // migration 0027 not run yet
  if (error || !data) {
    cacheLife("seconds"); // table missing (migration not run) or a blip: retry soon instead of hiding plans for hours
    return [];
  }
  return (data as unknown as Partial<DirectoryPlan>[]).map((p) => ({ social_count: 0, backlink_count: 0, ...p }) as DirectoryPlan);
}

/**
 * Mark an order paid and queue its directories. Idempotent (only a pending order flips), so the browser
 * callback and the Razorpay webhook can both call it. Directories are the top N active ones by the admin's
 * order, skipping any the maker already has live on their own board.
 */
export async function completeDirectoryOrder(orderId: string, providerRef: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("directory_orders")
    .update({ status: "paid", provider_ref: providerRef, paid_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();
  if (error) throw error;
  if (!order) return false;
  const socialCount: number = order.social_count ?? 0;
  const backlinkCount: number = order.backlink_count ?? 0;

  const [{ data: dirs }, { data: mine }] = await Promise.all([
    admin.from("directories").select("id").eq("is_active", true).order("sort_order", { ascending: true }).order("name", { ascending: true }).limit(1000),
    admin.from("directory_submissions").select("directory_id").eq("user_id", order.user_id).eq("status", "live"),
  ]);
  const done = new Set((mine ?? []).map((r) => r.directory_id as string));
  const picks = (dirs ?? []).filter((d) => !done.has(d.id as string)).slice(0, order.directory_count);
  if (picks.length) {
    const { error: itemsErr } = await admin
      .from("directory_order_items")
      .upsert(picks.map((d) => ({ order_id: order.id, directory_id: d.id })), { onConflict: "order_id,directory_id", ignoreDuplicates: true });
    if (itemsErr) console.error("[directory-order.items]", itemsErr.code, itemsErr.message); // admin can still add them by hand
  }

  if (socialCount + backlinkCount > 0) {
    const { data: targets } = await admin.from("growth_targets").select("id, kind, name").eq("is_active", true).order("sort_order", { ascending: true }).limit(300);
    const pick = (kind: "social" | "backlink", count: number) => {
      const pool = (targets ?? []).filter((t) => t.kind === kind);
      // Named targets first; any extra slots are open tasks the admin assigns later.
      return Array.from({ length: count }, (_, i) =>
        pool[i] ? { order_id: order.id, kind, target_id: pool[i].id, label: pool[i].name } : { order_id: order.id, kind, target_id: null, label: `${kind === "social" ? "Social profile" : "Backlink"} ${i + 1}` },
      );
    };
    const { error: taskErr } = await admin.from("directory_order_tasks").insert([...pick("social", socialCount), ...pick("backlink", backlinkCount)]);
    if (taskErr) console.error("[directory-order.tasks]", taskErr.code, taskErr.message);
  }

  const parts = planParts({ directory_count: order.directory_count, social_count: socialCount, backlink_count: backlinkCount }).join(", ");
  const vars = {
    PRODUCT: order.product_name,
    PLAN: order.plan_name,
    COUNT: parts,
    DAYS: String(order.delivery_days),
    PRICE: formatMoney(order.amount_cents, order.currency),
    ORDER_ID: order.id,
    ORDER_URL: "/directories/autosubmit#orders",
  };
  await notifyUser(
    order.user_id,
    { kind: "payment", title: `We're on it: ${order.product_name}`, body: `${order.plan_name}: ${parts} within ${order.delivery_days} days.`, link: "/directories/autosubmit#orders" },
    { template: "receipt-directory", vars, key: `receipt-dir-${order.id}` },
  );
  alertAdmin("admin-directory-order", { ...vars, ADMIN_URL: "/admin/directories/orders" }, `admin-dir-${order.id}`);
  revalidatePath("/admin/directories/orders");
  return true;
}
