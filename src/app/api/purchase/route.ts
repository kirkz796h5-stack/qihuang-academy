import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { CURRENCIES, convertPrice, type CurrencyCode } from "@/lib/currency";

// Simple in-memory rate limiting (per user, per minute)
const purchaseAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = purchaseAttempts.get(userId);

  if (!entry || now > entry.resetAt) {
    purchaseAttempts.set(userId, { count: 1, resetAt: now + 60_000 });
    return true;
  }

  if (entry.count >= 5) {
    return false;
  }

  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession();
    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 });
    }

    // Rate limit check
    if (!checkRateLimit(user.id)) {
      return NextResponse.json({ error: "操作过于频繁，请稍后再试" }, { status: 429 });
    }

    const body = await request.json();
    const { contentType, contentId, price, currency: requestedCurrency } = body;

    // Input validation
    if (!contentType || typeof contentType !== "string") {
      return NextResponse.json({ error: "参数错误：缺少内容类型" }, { status: 400 });
    }
    if (!contentId || typeof contentId !== "string" || contentId.length > 100) {
      return NextResponse.json({ error: "参数错误：缺少内容ID" }, { status: 400 });
    }
    if (contentType !== "COURSE" && contentType !== "COLUMN") {
      return NextResponse.json({ error: "内容类型错误" }, { status: 400 });
    }

    // Validate currency
    const currency: CurrencyCode =
      requestedCurrency && requestedCurrency in CURRENCIES
        ? requestedCurrency
        : "USD";

    // Verify content exists and get actual price
    let actualPriceCNY = 0;
    let contentTitle = "";

    if (contentType === "COURSE") {
      const course = await prisma.course.findUnique({ where: { id: contentId } });
      if (!course) return NextResponse.json({ error: "课程不存在" }, { status: 404 });
      if (!course.isPublished) return NextResponse.json({ error: "课程未上架" }, { status: 403 });
      actualPriceCNY = course.price;
      contentTitle = course.title;
    } else {
      const column = await prisma.column.findUnique({ where: { id: contentId } });
      if (!column) return NextResponse.json({ error: "专栏不存在" }, { status: 404 });
      if (!column.isPublished) return NextResponse.json({ error: "专栏未上架" }, { status: 403 });
      actualPriceCNY = column.price;
      contentTitle = column.title;
    }

    // Check if already purchased
    const existing = await prisma.purchase.findUnique({
      where: {
        userId_contentType_contentId: {
          userId: user.id,
          contentType,
          contentId,
        },
      },
    });

    if (existing) {
      return NextResponse.json({ success: true, message: "已购买，无需重复购买" });
    }

    // Free content - auto-unlock
    if (actualPriceCNY === 0) {
      await prisma.purchase.create({
        data: {
          userId: user.id,
          contentType,
          contentId,
          price: 0,
        },
      });
      return NextResponse.json({ success: true, message: "免费内容已解锁" });
    }

    // Verify price matches (prevent tampering)
    const expectedPrice = price || actualPriceCNY;
    if (Math.abs(expectedPrice - actualPriceCNY) > 0.01) {
      return NextResponse.json({ error: "价格不匹配，请刷新页面重试" }, { status: 400 });
    }

    // Calculate price in selected currency
    const priceInCurrency = convertPrice(actualPriceCNY, currency);

    // Create purchase (mock payment - auto-complete)
    // In production, this would integrate with Stripe/etc.
    await prisma.purchase.create({
      data: {
        userId: user.id,
        contentType,
        contentId,
        price: actualPriceCNY, // Store in CNY as base currency
      },
    });

    return NextResponse.json({
      success: true,
      message: "购买成功",
      details: {
        title: contentTitle,
        priceCNY: actualPriceCNY,
        pricePaid: priceInCurrency,
        currency,
      },
    });
  } catch (error) {
    console.error("Purchase error:", error);
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
