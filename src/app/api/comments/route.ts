import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// POST /api/comments - Create a comment or review
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { targetType, targetId, content, rating } = body;

    if (!targetType || !targetId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (!["COURSE", "COLUMN", "ARTICLE"].includes(targetType)) {
      return NextResponse.json({ error: "Invalid targetType" }, { status: 400 });
    }

    // Rate limiting: max 1 comment per minute per user
    const recentComment = await prisma.comment.findFirst({
      where: {
        userId: session.userId,
        createdAt: { gte: new Date(Date.now() - 60 * 1000) },
      },
    });

    if (recentComment) {
      return NextResponse.json({ error: "Please wait before posting again" }, { status: 429 });
    }

    const comment = await prisma.comment.create({
      data: {
        userId: session.userId,
        targetType,
        targetId,
        content: content.slice(0, 1000), // Limit to 1000 chars
        rating: rating ? Math.min(5, Math.max(1, parseInt(rating))) : 0,
      },
      include: {
        user: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json({ comment });
  } catch (error) {
    console.error("Comment creation error:", error);
    return NextResponse.json({ error: "Failed to create comment" }, { status: 500 });
  }
}

// GET /api/comments?type=COURSE&id=xxx - Get comments for a target
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id = searchParams.get("id");
  const withRating = searchParams.get("withRating") === "true";

  if (!type || !id) {
    return NextResponse.json({ error: "Missing type or id" }, { status: 400 });
  }

  const where: any = { targetType: type, targetId: id };
  if (withRating) {
    where.rating = { gt: 0 };
  }

  const comments = await prisma.comment.findMany({
    where,
    include: {
      user: {
        select: { id: true, name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Calculate average rating if requested
  let avgRating = 0;
  let totalRatings = 0;
  if (withRating) {
    const rated = comments.filter((c) => c.rating > 0);
    if (rated.length > 0) {
      avgRating = rated.reduce((sum, c) => sum + c.rating, 0) / rated.length;
      totalRatings = rated.length;
    }
  }

  return NextResponse.json({ comments, avgRating, totalRatings });
}
