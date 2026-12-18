import { verifyWebhookSignature } from "@/lib/payments/razorpay";
import { completePayment } from "@/lib/payments/fulfill";
import { completeDirectoryOrder } from "@/lib/directory-service-data";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Razorpay webhook: source of truth for payments (works even if the buyer closed the tab).
 * Events: payment.captured, order.paid, refund.processed. All handlers are idempotent.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!signature || !verifyWebhookSignature(raw, signature)) return new Response("invalid signature", { status: 400 });

  let event: { event: string; payload: { payment?: { entity: { id: string; order_id: string } }; refund?: { entity: { payment_id: string } } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("bad json", { status: 400 });
  }

  const admin = createAdminClient();
  try {
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload.payment?.entity;
      if (payment?.order_id) {
        const { data } = await admin.from("payments").select("id").eq("provider_order_id", payment.order_id).maybeSingle();
        if (data) await completePayment(data.id, payment.id);
        else {
          // Not a Premium/ad payment: maybe a "we submit for you" order (migration 0026).
          const { data: order } = await admin.from("directory_orders").select("id").eq("provider_order_id", payment.order_id).maybeSingle();
          if (order) await completeDirectoryOrder(order.id, payment.id);
        }
      }
    } else if (event.event === "refund.processed") {
      const paymentId = event.payload.refund?.entity.payment_id;
      if (paymentId) {
        const { data: pay } = await admin.from("payments").update({ status: "refunded" })
          .eq("provider_ref", paymentId).eq("status", "paid").select("id, kind, product_id").maybeSingle();
        // Refunded = take back what was bought (Premium badge or the booked ad weeks).
        if (pay?.kind === "premium") await admin.from("products").update({ is_premium: false, premium_since: null }).eq("id", pay.product_id);
        else if (pay) await admin.from("ad_slots").delete().eq("payment_id", pay.id);
        else await admin.from("directory_orders").update({ status: "refunded" }).eq("provider_ref", paymentId).neq("status", "refunded");
      }
    }
  } catch (e) {
    console.error("[webhook.razorpay]", event.event, e);
    return new Response("retry", { status: 500 });
  }
  return new Response("ok");
}
