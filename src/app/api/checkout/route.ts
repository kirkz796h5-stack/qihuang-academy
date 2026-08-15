import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { convertPrice, CURRENCIES, type CurrencyCode } from "@/lib/currency";
import { getStripe, getSiteUrl } from "@/lib/stripe";

// Stripe Checkout supports these presentment currencies for card payments.
// CNY is not reliably supported, so it is settled in USD instead.
const STRIPE_SUPPORTED: CurrencyCode[] = ["USD", "EUR"];

export async function POST(request: NextRequest) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "请先登录 / Please login first" }, { status: 401 });
    }

    const stripe = getStripe();
    if (!stripe) {
      // Stripe not configured — tell the client to use the mock purchase flow
      return NextResponse.json({ mock: true });
    }

    const body = await request.json();
    const { contentType, contentId, currency: requestedCurrency } = body;

    if (contentType !== "COURSE" && contentType !== "COLUMN") {
      return NextResponse.json({ error: "参数错误 / Bad request" }, { status: 400 });
    }

    const currency: CurrencyCode =
      requestedCurrency && requestedCurrency in CURRENCIES ? requestedCurrency : "USD";
    const settleCurrency: CurrencyCode = STRIPE_SUPPORTED.includes(currency) ? currency : "USD";

    // Load content, verify price server-side (never trust client price)
    let priceCNY = 0;
    let title = "";
    let redirectPath = "";

    if (contentType === "COURSE") {
      const course = await prisma.course.findUnique({ where: { id: contentId } });
      if (!course || !course.isPublished) {
        return NextResponse.json({ error: "课程不存在或未上架 / Course not available" }, { status: 404 });
      }
      priceCNY = course.price;
      title = course.title;
      redirectPath = `/courses/${contentId}`;
    } else {
      const column = await prisma.column.findUnique({ where: { id: contentId } });
      if (!column || !column.isPublished) {
        return NextResponse.json({ error: "专栏不存在或未上架 / Column not available" }, { status: 404 });
      }
      priceCNY = column.price;
      title = column.title;
      redirectPath = `/columns/${contentId}`;
    }

    if (priceCNY === 0) {
      return NextResponse.json({ mock: true, free: true });
    }

    // Already purchased?
    const existing = await prisma.purchase.findUnique({
      where: { userId_contentType_contentId: { userId: user.id, contentType, contentId } },
    });
    if (existing) {
      return NextResponse.json({ alreadyPurchased: true });
    }

    const amount = Math.round(convertPrice(priceCNY, settleCurrency) * 100); // in cents

    const siteUrl = getSiteUrl();
    const successUrl = `${siteUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${siteUrl}${redirectPath}?payment=canceled`;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: settleCurrency.toLowerCase(),
            unit_amount: amount,
            product_data: {
              name: title,
            },
          },
        },
      ],
      client_reference_id: user.id,
      metadata: {
        userId: user.id,
        contentType,
        contentId,
        priceCNY: String(priceCNY),
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "创建支付会话失败 / Failed to create checkout session" },
      { status: 500 }
    );
  }
}
