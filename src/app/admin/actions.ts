"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { revalidateProduct } from "@/lib/revalidate";
import { requireAdmin, getNextInQueue } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { todayUTC } from "@/lib/format";
import { notifyUser, type EmailSpec } from "@/lib/notify";
import { htmlNote } from "@/lib/mailer";
import { CURRENCY, LIMITS, MAX_OFFLINE_AMOUNT, PAY_METHODS } from "@/lib/pricing";
import { PLAN_COLUMNS, PRICING_TAG, type PlanRow } from "@/lib/plans";
import { TAGS } from "@/lib/cache-tags";
import { formatMoney } from "@/lib/format";
import { currentWeek, isValidWeek, shiftWeek, weekDates, weekLabel } from "@/lib/weeks";

type Supabase = Awaited<ReturnType<typeof createClient>>;

async function audit(
  supabase: Supabase,
  adminId: string,
  entry: { action: string; target_type: "product" | "user" | "comment" | "payment" | "plan" | "setting"; target_id: string; target_label?: string; note?: string | null },
) {
  const { error } = await supabase.from("admin_actions").insert({ admin_id: adminId, ...entry });
  if (error) console.error("[audit]", error.code, error.message);
}


/** Moderation changes what everyone sees: expire the shared caches explicitly, then the routes. */
function revalidateEverywhere(slug?: string) {
  updateTag(TAGS.board);
  updateTag(TAGS.catalog);
  updateTag(TAGS.ads);
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
  if (slug) revalidateProduct(slug);
}

// ------------------------------------------------------------------ review
const reviewSchema = z.discriminatedUnion("decision", [
  z.object({ id: z.uuid(), decision: z.literal("approve"), launch_date: z.iso.date().optional(), featured: z.literal("on").optional(), note: z.string().max(1000).optional() }),
  z.object({ id: z.uuid(), decision: z.literal("changes"), note: z.string().trim().min(10, "Explain what needs to change (10+ characters)").max(1000) }),
  z.object({ id: z.uuid(), decision: z.literal("reject"), note: z.string().trim().min(5, "Give a short reason").max(1000) }),
]);

export type ReviewState = { error?: string };

export async function reviewProduct(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(
    [...formData.entries()].filter(([, v]) => typeof v === "string" && v !== "").map(([k, v]) => [k, v as string]),
  );
  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const input = parsed.data;

  const supabase = await createClient();
  const [{ data: product }, { data: settings }] = await Promise.all([
    supabase.from("products").select("id, slug, name, maker_id, status, submitted_at, is_premium").eq("id", input.id).maybeSingle(),
    // Authoritative (uncached) read: the listing policy decides whether approval publishes.
    input.decision === "approve" ? supabase.from("site_settings").select("require_plan").maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (!product) return { error: "Product not found" };

  const reviewed = { reviewed_at: new Date().toISOString(), reviewed_by: admin.id };
  let update: Record<string, unknown>;
  let notification: { kind: string; title: string; body?: string | null; link?: string };
  let mail: EmailSpec;
  const key = `review-${product.id}-${input.decision}-${reviewed.reviewed_at}`;
  const productUrl = `/p/${product.slug}`;
  const editUrl = `/p/${product.slug}/edit`;

  if (input.decision === "approve" && settings?.require_plan && !product.is_premium) {
    // Plan required: approved by a human, but hidden until the maker buys Premium (payment publishes it).
    const launch = input.launch_date && input.launch_date >= todayUTC() ? input.launch_date : todayUTC();
    const pricingUrl = `/pricing?product=${product.id}#premium`;
    update = { status: "awaiting_plan", launch_date: launch, featured: input.featured === "on", review_note: input.note || null, ...reviewed };
    notification = {
      kind: "product_approved",
      title: `${product.name} is approved`,
      body: "Choose a plan to publish it. It goes live as soon as the payment is done.",
      link: pricingUrl,
    };
    mail = {
      template: "product-approved-needs-plan",
      vars: { PRODUCT: product.name, PRICING_URL: pricingUrl, NOTE_HTML: htmlNote("Note from the reviewer:", input.note) },
      key,
    };
  } else if (input.decision === "approve") {
    const launch = input.launch_date && input.launch_date >= todayUTC() ? input.launch_date : todayUTC();
    update = { status: "approved", launch_date: launch, featured: input.featured === "on", review_note: input.note || null, ...reviewed };
    notification = {
      kind: "product_approved",
      title: `${product.name} is approved`,
      body: launch === todayUTC() ? "It's live now. Share it with your audience to collect upvotes." : `It will launch on ${launch}.`,
      link: `/p/${product.slug}`,
    };
    const liveNow = launch === todayUTC();
    mail = {
      template: liveNow ? "product-approved-live" : "product-approved-scheduled",
      vars: { PRODUCT: product.name, LAUNCH_DATE: launch, PRODUCT_URL: productUrl, NOTE_HTML: htmlNote("Note from the reviewer:", input.note) },
      key,
    };
  } else if (input.decision === "changes") {
    update = { status: "changes_requested", review_note: input.note, ...reviewed };
    notification = { kind: "changes_requested", title: `Changes requested for ${product.name}`, body: input.note, link: editUrl };
    mail = { template: "product-changes", vars: { PRODUCT: product.name, NOTE: input.note, EDIT_URL: editUrl }, key };
  } else {
    update = { status: "rejected", review_note: input.note, featured: false, ...reviewed };
    notification = { kind: "product_rejected", title: `${product.name} was not approved`, body: input.note, link: "/dashboard" };
    mail = { template: "product-rejected", vars: { PRODUCT: product.name, REASON: input.note, DASHBOARD_URL: "/dashboard" }, key };
  }

  const { error } = await supabase.from("products").update(update).eq("id", product.id);
  if (error) {
    console.error("[review]", error.code, error.message);
    return { error: "Could not save the review. Please retry." };
  }

  await Promise.all([
    audit(supabase, admin.id, {
      action: `product.${input.decision}`,
      target_type: "product",
      target_id: product.id,
      target_label: product.name,
      note: "note" in input ? input.note : null,
    }),
    notifyUser(product.maker_id, notification, mail),
  ]);
  revalidateEverywhere(product.slug);

  // Keep the reviewer in flow: jump straight to the next item in the queue.
  const next = await getNextInQueue(product.submitted_at, product.id);
  redirect(next ? `/admin/review/${next}?done=${input.decision}` : `/admin/review?done=${input.decision}`);
}

/** A listing that waited for a plan just went public (admin publish or comped Premium): tell the maker. */
async function notifyPublished(product: { slug: string; name: string; maker_id: string }, launch: string) {
  const liveNow = launch === todayUTC();
  await notifyUser(
    product.maker_id,
    { kind: "product_approved", title: `${product.name} is published`, body: liveNow ? "It's live now." : `It will launch on ${launch}.`, link: `/p/${product.slug}` },
    {
      template: liveNow ? "product-approved-live" : "product-approved-scheduled",
      vars: { PRODUCT: product.name, LAUNCH_DATE: launch, PRODUCT_URL: `/p/${product.slug}`, NOTE_HTML: "" },
      key: `published-${product.slug}-${launch}`,
    },
  );
}

// ------------------------------------------------------------------ product toggles (products table)
export async function setProductFlag(formData: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  const op = formData.get("op");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 1000);
  if (!id.success) return;

  const supabase = await createClient();
  const { data: product } = await supabase.from("products").select("id, slug, name, maker_id, launch_date, status").eq("id", id.data).maybeSingle();
  if (!product) return;
  const today = todayUTC();
  // Publishing a listing that waited for a plan: never into a week that has already passed.
  const waiting = product.status === "awaiting_plan";
  const publishDate = waiting && (!product.launch_date || product.launch_date < today) ? today : (product.launch_date ?? today);

  const updates: Record<string, Record<string, unknown>> = {
    feature: { featured: true },
    unfeature: { featured: false },
    unpublish: { status: "changes_requested", featured: false, review_note: reason || "Temporarily unpublished by the CleanLaunch team. Please check your listing and resubmit." },
    restore: { status: "approved", launch_date: publishDate },
  };
  if (typeof op !== "string" || !(op in updates)) return;

  const { error } = await supabase.from("products").update(updates[op]).eq("id", product.id);
  if (error) return console.error("[product.flag]", error.code, error.message);

  await audit(supabase, admin.id, { action: `product.${op}`, target_type: "product", target_id: product.id, target_label: product.name });
  if (op === "restore" && waiting) await notifyPublished(product, publishDate);
  if (op === "unpublish") {
    await notifyUser(
      product.maker_id,
      { kind: "product_unpublished", title: `${product.name} was unpublished`, body: reason || "Please review your listing and resubmit it.", link: `/p/${product.slug}/edit` },
      {
        template: "product-unpublished",
        vars: { PRODUCT: product.name, REASON: reason || "Something on the listing needs a quick check.", EDIT_URL: `/p/${product.slug}/edit` },
      },
    );
  }
  revalidateEverywhere(product.slug);
}

// ------------------------------------------------------------------ users
export async function setUserBan(formData: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  const banned = formData.get("banned") === "true";
  if (!id.success || id.data === admin.id) return; // never ban yourself

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .update({ banned })
    .eq("id", id.data)
    .select("full_name")
    .maybeSingle();
  if (error) return console.error("[user.ban]", error.code, error.message);

  await audit(supabase, admin.id, {
    action: banned ? "user.ban" : "user.unban",
    target_type: "user",
    target_id: id.data,
    target_label: profile?.full_name ?? undefined,
  });
  revalidatePath("/admin/users");
}


// ------------------------------------------------------------------ live listing tools
const messageSchema = z.object({ id: z.uuid(), message: z.string().trim().min(5, "Write a short message").max(1000) });

/** Message the maker about a live listing (in-app notification + email when Resend is configured). */
export async function messageMaker(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = messageSchema.safeParse({ id: formData.get("id"), message: formData.get("message") });
  if (!parsed.success) return;
  const supabase = await createClient();
  const { data: product } = await supabase.from("products").select("id, slug, name, maker_id").eq("id", parsed.data.id).maybeSingle();
  if (!product) return;

  await notifyUser(
    product.maker_id,
    { kind: "admin_message", title: `Message from the CleanLaunch team about ${product.name}`, body: parsed.data.message, link: `/p/${product.slug}/edit` },
    { template: "team-message", vars: { PRODUCT: product.name, MESSAGE: parsed.data.message, EDIT_URL: `/p/${product.slug}/edit` } },
  );
  await audit(supabase, admin.id, { action: "product.message", target_type: "product", target_id: product.id, target_label: product.name, note: parsed.data.message });
  revalidateProduct(product.slug);
  redirect(`/p/${product.slug}?admin=sent`);
}

/** Grant or remove Premium manually (comped launches, refunds). */
export async function setPremium(formData: FormData) {
  const admin = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  const on = formData.get("on") === "1";
  if (!id.success) return;
  const supabase = await createClient();
  const { data: product } = await supabase.from("products").select("id, slug, name, maker_id, status, launch_date").eq("id", id.data).maybeSingle();
  if (!product) return;
  const today = todayUTC();
  const publish = on && product.status === "awaiting_plan";
  const publishDate = !product.launch_date || product.launch_date < today ? today : product.launch_date;
  const { error } = await supabase
    .from("products")
    .update({ is_premium: on, premium_since: on ? new Date().toISOString() : null, ...(publish ? { status: "approved", launch_date: publishDate } : {}) })
    .eq("id", product.id);
  if (error) return console.error("[product.premium]", error.code, error.message);
  if (publish) await notifyPublished(product, publishDate);
  await audit(supabase, admin.id, { action: "product.premium", target_type: "product", target_id: product.id, target_label: product.name, note: on ? "on" : "off" });
  revalidateEverywhere(product.slug);
}

// ------------------------------------------------------------------ packages (admin grants: free or paid offline)
const PACKAGE_LABEL = { premium: "Premium", ad_feed: "Feed ad", ad_sidebar: "Sidebar ad" } as const;

const grantSchema = z.object({
  product_id: z.uuid(),
  kind: z.enum(["premium", "ad_feed", "ad_sidebar"]),
  weeks: z.array(z.string().refine(isValidWeek, "Invalid week")).max(LIMITS.maxWeeks, `At most ${LIMITS.maxWeeks} weeks at a time`),
  method: z.enum(["free", "cash", "upi", "bank", "other"], { error: "Choose how it was paid" }),
  amount: z.coerce
    .number({ error: "Enter the amount received" })
    .multipleOf(0.01, "At most 2 decimals")
    .transform((r) => Math.round(r * 100))
    .pipe(z.number().int().min(0, "Amount can't be negative").max(MAX_OFFLINE_AMOUNT, `Maximum is ${formatMoney(MAX_OFFLINE_AMOUNT, CURRENCY)}`)),
  note: z.string().trim().max(500).optional(),
});

export type GrantState = { ok?: string; error?: string };

/** Map the RPC's exceptions (migrations 0022, 0023) to messages an admin can act on. */
function grantError(message: string, code?: string): string {
  if (code === "PGRST202" || code === "42883") return "Run migration 0023 to assign packages.";
  if (message.includes("already_premium")) return "This product already has Premium.";
  if (message.includes("not_live")) return "Ads can only run for live (approved) products.";
  if (message.includes("no_weeks")) return "Pick at least one week.";
  const taken = message.match(/week_taken:(\S+)/);
  if (taken) return `${weekLabel(taken[1])} is already booked for this placement. Nothing was assigned.`;
  const past = message.match(/past_week:(\S+)/);
  if (past) return `${weekLabel(past[1])} is in the past.`;
  if (message.includes("bad_amount")) return "Enter the amount received, or choose Free.";
  if (message.includes("not_found")) return "Product not found.";
  return "Could not assign the package. Please retry.";
}

/** Give a maker's product a package without online checkout: free, or paid by cash/UPI/bank. Recorded as a payment. */
export async function grantPackage(_prev: GrantState, formData: FormData): Promise<GrantState> {
  const admin = await requireAdmin("/admin/packages");
  const parsed = grantSchema.safeParse({
    product_id: formData.get("product_id"),
    kind: formData.get("kind"),
    weeks: [...new Set(formData.getAll("weeks").map(String))].sort(),
    method: formData.get("method"),
    amount: formData.get("method") === "free" ? 0 : formData.get("amount") || undefined,
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const input = parsed.data;
  const weeks = input.kind === "premium" ? [] : input.weeks;
  if (input.kind !== "premium" && weeks.length === 0) return { error: "Pick at least one week." };
  if (weeks.some((w) => w > shiftWeek(currentWeek(), 52))) return { error: "Ads can be booked up to one year ahead." };
  if (input.method !== "free" && input.amount === 0) return { error: "Enter the amount received, or choose Free." };

  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("id, slug, name, maker_id, status, launch_date")
    .eq("id", input.product_id)
    .maybeSingle();
  if (!product) return { error: "Product not found." };

  const { error } = await supabase.rpc("admin_grant_package", {
    p_product_id: product.id,
    p_kind: input.kind,
    p_weeks: weeks,
    p_currency: CURRENCY,
    p_amount: input.amount,
    p_method: input.method,
    p_note: input.note ?? null,
  });
  if (error) {
    console.error("[package.grant]", error.code, error.message);
    return { error: grantError(error.message, error.code) };
  }

  const label = PACKAGE_LABEL[input.kind];
  const weekText = weeks.map((w) => `${weekLabel(w, true)}: ${weekDates(w)}`).join(", ");
  const what = weeks.length ? `${label} (${weekText})` : label;
  const paid = input.method === "free" ? "free of charge" : `${formatMoney(input.amount, CURRENCY)} received (${PAY_METHODS[input.method]})`;
  const published = input.kind === "premium" && product.status === "awaiting_plan";

  await Promise.all([
    audit(supabase, admin.id, { action: "package.grant", target_type: "product", target_id: product.id, target_label: product.name, note: [what, paid, input.note].filter(Boolean).join(" · ") }),
    published
      ? notifyPublished(product, !product.launch_date || product.launch_date < todayUTC() ? todayUTC() : product.launch_date)
      : notifyUser(
          product.maker_id,
          { kind: "package_granted", title: `${product.name} got ${label}`, body: `The CleanLaunch team added ${what}, ${paid}.${input.note ? ` ${input.note}` : ""}`, link: "/dashboard/billing" },
          {
            template: "team-message",
            vars: { PRODUCT: product.name, MESSAGE: `We added ${what} to ${product.name}, ${paid}.${input.note ? ` ${input.note}` : ""}`, EDIT_URL: `/p/${product.slug}` },
          },
        ),
  ]);
  revalidateEverywhere(product.slug);
  return { ok: `${what} assigned to ${product.name}, ${paid}.` };
}

/** Free an ad week (refund, moving a booking). The payment row stays as the record of what was sold. */
export async function revokeAdSlot(formData: FormData) {
  const admin = await requireAdmin("/admin/packages");
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  const { data: slot, error } = await supabase
    .from("ad_slots")
    .delete()
    .eq("id", id.data)
    .select("placement, iso_week, product:products(id, slug, name)")
    .maybeSingle();
  if (error) return console.error("[package.revoke]", error.code, error.message);
  if (!slot) return; // already gone, or migration 0022 (delete policy) not applied
  const product = slot.product as unknown as { id: string; slug: string; name: string } | null;
  await audit(supabase, admin.id, {
    action: "package.revoke",
    target_type: "product",
    target_id: product?.id ?? id.data,
    target_label: product?.name,
    note: `${slot.placement === "feed" ? "Feed ad" : "Sidebar ad"} ${weekLabel(slot.iso_week, true)}`,
  });
  revalidateEverywhere(product?.slug);
}

// ------------------------------------------------------------------ pricing (plans table)
const rupees = z.coerce
  .number({ error: "Enter a price" })
  .multipleOf(0.01, "At most 2 decimals")
  .transform((r) => Math.round(r * 100))
  .pipe(z.number().int().min(LIMITS.minPrice, `Minimum is ${formatMoney(LIMITS.minPrice, CURRENCY)}`).max(LIMITS.maxPrice, `Maximum is ${formatMoney(LIMITS.maxPrice, CURRENCY)}`));
const smallInt = (min: number, max: number, label: string) =>
  z.coerce.number().int(`${label} must be a whole number`).min(min, `${label}: at least ${min}`).max(max, `${label}: at most ${max}`);

const planBase = {
  updated_at: z.string().min(10).max(40), // optimistic lock: what the admin was looking at
  name: z.string().trim().min(2, "Name is too short").max(40),
  blurb: z.string().trim().max(160).default(""),
  price: rupees,
  perks: z
    .string()
    .default("")
    .transform((t) => t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(LIMITS.perkLength, `Each perk: max ${LIMITS.perkLength} characters`)).max(LIMITS.maxPerks, `Max ${LIMITS.maxPerks} perks`)),
  active: z.literal("on").optional(),
};
const planSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("premium"), ...planBase }),
  z.object({
    kind: z.enum(["ad_feed", "ad_sidebar"]),
    ...planBase,
    max_weeks: smallInt(1, LIMITS.maxWeeks, "Max weeks"),
    bundle_min_weeks: smallInt(2, LIMITS.maxWeeks, "Bundle weeks"),
    bundle_percent_off: smallInt(0, LIMITS.maxPercentOff, "Discount"),
  }),
]);

export type PlanState = { ok?: boolean; error?: string };

/** Edit one plan. Takes effect on the next page view; existing payments keep their snapshotted amount. */
export async function updatePlan(_prev: PlanState, formData: FormData): Promise<PlanState> {
  const admin = await requireAdmin("/admin/pricing");
  const parsed = planSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  const input = parsed.data;

  const update = {
    name: input.name,
    blurb: input.blurb,
    price_cents: input.price,
    perks: input.perks,
    is_active: input.active === "on",
    ...(input.kind === "premium"
      ? {}
      : { max_weeks: input.max_weeks, bundle_min_weeks: input.bundle_min_weeks, bundle_percent_off: input.bundle_percent_off }),
  };

  const supabase = await createClient(); // RLS: only admins may update plans
  const { data: before } = await supabase.from("plans").select(PLAN_COLUMNS).eq("kind", input.kind).maybeSingle<PlanRow>();
  if (!before) return { error: "Plan not found. Has migration 0015 been run?" };

  // Optimistic lock: refuse to overwrite a change another admin saved since this form loaded.
  const { data: saved, error } = await supabase
    .from("plans")
    .update(update)
    .eq("kind", input.kind)
    .eq("updated_at", input.updated_at)
    .select("kind");
  if (error) {
    console.error("[plan.update]", error.code, error.message);
    return { error: error.code === "23514" ? "A value is outside the allowed range." : "Could not save. Please retry." };
  }
  if (!saved?.length) return { error: "Someone else changed this plan meanwhile. Reload the page and try again." };

  const changes = [
    before.price_cents !== update.price_cents && `price ${formatMoney(before.price_cents, CURRENCY)} → ${formatMoney(update.price_cents, CURRENCY)}`,
    before.is_active !== update.is_active && (update.is_active ? "resumed sales" : "paused sales"),
    "max_weeks" in update && before.max_weeks !== update.max_weeks && `max weeks ${before.max_weeks} → ${update.max_weeks}`,
    "bundle_percent_off" in update &&
      (before.bundle_percent_off !== update.bundle_percent_off || before.bundle_min_weeks !== update.bundle_min_weeks) &&
      `bundle ${before.bundle_percent_off}%/${before.bundle_min_weeks}w → ${update.bundle_percent_off}%/${update.bundle_min_weeks}w`,
    (before.name !== update.name || before.blurb !== update.blurb || before.perks.join("|") !== update.perks.join("|")) && "copy edited",
  ].filter(Boolean);

  await audit(supabase, admin.id, { action: "plan.update", target_type: "plan", target_id: input.kind, target_label: update.name, note: changes.join("; ") || "no changes" });
  updateTag(PRICING_TAG); // expire cached prices now (read-your-own-writes)
  revalidatePath("/", "layout");
  return { ok: true };
}

// ------------------------------------------------------------------ listing policy (site_settings)
/** Admin switch: does an approved product need a paid plan before it is shown anywhere? */
export async function setListingPolicy(formData: FormData) {
  const admin = await requireAdmin();
  const requirePlan = formData.get("require_plan") === "1";
  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update({ require_plan: requirePlan, updated_at: new Date().toISOString(), updated_by: admin.id })
    .eq("id", true);
  if (error) return console.error("[settings.listing]", error.code, error.message);
  await audit(supabase, admin.id, { action: "setting.listing_policy", target_type: "setting", target_id: "require_plan", target_label: "Listing policy", note: requirePlan ? "plan required" : "free listings" });
  updateTag(TAGS.settings);
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/submit");
}
