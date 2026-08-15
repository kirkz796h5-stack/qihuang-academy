import Stripe from "stripe";

/**
 * Stripe integration module.
 *
 * The site works without Stripe configured (falls back to demo/mock purchase).
 * To enable real payments, set these in `.env`:
 *   STRIPE_SECRET_KEY=sk_live_... or sk_test_...
 *   STRIPE_WEBHOOK_SECRET=whsec_...
 *   NEXT_PUBLIC_SITE_URL=https://your-domain.com   (used for success/cancel URLs)
 */

let stripeClient: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

export function isStripeEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}
