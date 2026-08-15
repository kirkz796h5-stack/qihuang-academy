import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe webhook endpoint.
 *
 * Setup (local dev):
 *   stripe listen --forward-to localhost:3000/api/webhooks/stripe
 *
 * Setup (production):
 *   In Stripe Dashboard → Developers → Webhooks → add endpoint
 *   https://your-domain.com/api/webhooks/stripe
 *   Event: checkout.session.completed
 *   Copy the signing secret into STRIPE_WEBHOOK_SECRET.
 */

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const payload = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    if (session.payment_status === "paid") {
      const { userId, contentType, contentId, priceCNY } = session.metadata ?? {};

      if (userId && contentType && contentId) {
        try {
          // Idempotent create: skip if this session was already processed
          const bySession = await prisma.purchase.findUnique({
            where: { stripeSessionId: session.id },
          });
          if (bySession) {
            return NextResponse.json({ received: true, duplicate: true });
          }

          await prisma.purchase.create({
            data: {
              userId,
              contentType,
              contentId,
              price: Number(priceCNY) || 0,
              stripeSessionId: session.id,
            },
          });
        } catch (err) {
          // Most likely the unique([userId, contentType, contentId]) constraint
          // hit because the success page already recorded the purchase — fine.
          console.log("Webhook purchase create skipped (likely duplicate):", err);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
