"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRazorpayOrder, verifyCheckoutSignature } from "@/lib/payments/razorpay";
import { completeDirectoryOrder } from "@/lib/directory-service-data";
import { briefSchema, planParts } from "@/lib/directory-service";
import { allowRequest } from "@/lib/rate-limit";
import { hasServerEnv, serverEnv } from "@/lib/server-env";
import { CURRENCY } from "@/lib/pricing";

export type DirectoryCheckout =
  | { ok: true; keyId: string; rzpOrderId: string; amount: number; currency: string; description: string; email: string }
  | { ok: false; error: string; login?: boolean };

/**
 * Start a "we submit for you" order. The browser sends the plan id and the brief only: the price, count and
 * delivery time are read fresh from directory_plans here and snapshotted onto the order.
 */
export async function startDirectoryCheckout(input: unknown): Promise<DirectoryCheckout> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Log in to continue.", login: true };
  if (!allowRequest(`dir:checkout:${user.id}`, 6, 60_000)) return { ok: false, error: "Too many attempts. Wait a minute." };
  const parsed = briefSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const b = parsed.data;
  const contactEmail = b.contactEmail || user.email;
  if (!contactEmail) return { ok: false, error: "Add an email for updates." };
  if (!hasServerEnv("RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "SUPABASE_SECRET_KEY")) {
    return { ok: false, error: "Payments aren't configured yet. Please try again later." };
  }

  const admin = createAdminClient();
  const { data: plan } = await admin
    .from("directory_plans")
    .select("*") // social_count / backlink_count exist after migration 0027
    .eq("id", b.planId)
    .maybeSingle();
  if (!plan?.is_active) return { ok: false, error: "This package isn't available right now. Pick another one." };

  const { data: order, error } = await admin
    .from("directory_orders")
    .insert({
      user_id: user.id,
      plan_id: plan.id,
      plan_name: plan.name,
      directory_count: plan.directory_count,
      ...(plan.social_count != null ? { social_count: plan.social_count, backlink_count: plan.backlink_count } : {}),
      delivery_days: plan.delivery_days,
      amount_cents: plan.price_cents,
      currency: CURRENCY,
      product_name: b.productName,
      product_url: b.productUrl,
      tagline: b.tagline,
      description: b.description,
      contact_email: contactEmail,
      notes: b.notes,
    })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[dir-checkout.create]", error?.code, error?.message);
    return { ok: false, error: "Could not start checkout. Please retry." };
  }

  try {
    const rzp = await createRazorpayOrder({ amount: plan.price_cents, currency: CURRENCY, receipt: order.id, notes: { directory_order_id: order.id } });
    await admin.from("directory_orders").update({ provider: "razorpay", provider_order_id: rzp.id }).eq("id", order.id);
    return { ok: true, keyId: serverEnv("RAZORPAY_KEY_ID"), rzpOrderId: rzp.id, amount: rzp.amount, currency: rzp.currency, description: `${plan.name} · ${planParts(plan).join(", ")}`, email: user.email ?? "" };
  } catch (e) {
    console.error("[dir-checkout.rzp]", e);
    await admin.from("directory_orders").update({ status: "failed" }).eq("id", order.id);
    return { ok: false, error: "Payment provider unavailable. Please retry in a minute." };
  }
}

const confirmSchema = z.object({
  razorpay_order_id: z.string().min(5).max(64),
  razorpay_payment_id: z.string().min(5).max(64),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
});

/** Browser callback after Checkout. The webhook does the same thing if the tab is closed. */
export async function confirmDirectoryCheckout(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Session expired. Your payment is safe; your order will appear within a minute." };
  const parsed = confirmSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid payment response." };
  const p = parsed.data;
  if (!verifyCheckoutSignature(p.razorpay_order_id, p.razorpay_payment_id, p.razorpay_signature)) {
    return { ok: false, error: "Payment could not be verified." };
  }
  const admin = createAdminClient();
  const { data: order } = await admin.from("directory_orders").select("id, user_id").eq("provider_order_id", p.razorpay_order_id).maybeSingle();
  if (!order || order.user_id !== user.id) return { ok: false, error: "Order not found." };
  try {
    await completeDirectoryOrder(order.id, p.razorpay_payment_id);
  } catch (e) {
    console.error("[dir-checkout.confirm]", e); // the webhook retries
  }
  revalidatePath("/directories/autosubmit");
  return { ok: true };
}
