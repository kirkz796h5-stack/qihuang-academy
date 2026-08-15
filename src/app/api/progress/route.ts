import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// POST /api/progress - Update chapter progress
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { chapterId, completed, watchedSeconds } = body;

    if (!chapterId) {
      return NextResponse.json({ error: "chapterId is required" }, { status: 400 });
    }

    // Verify the chapter exists
    const chapter = await prisma.chapter.findUnique({ where: { id: chapterId } });
    if (!chapter) {
      return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
    }

    // Verify user has purchased the course
    const hasPurchased = await prisma.purchase.findUnique({
      where: {
        userId_contentType_contentId: {
          userId: session.userId,
          contentType: "COURSE",
          contentId: chapter.courseId,
        },
      },
    });

    if (!hasPurchased) {
      return NextResponse.json({ error: "You have not purchased this course" }, { status: 403 });
    }

    // Upsert progress
    const progress = await prisma.progress.upsert({
      where: {
        userId_chapterId: {
          userId: session.userId,
          chapterId: chapterId,
        },
      },
      update: {
        completed: completed ?? undefined,
        watchedSeconds: watchedSeconds ?? undefined,
      },
      create: {
        userId: session.userId,
        chapterId,
        completed: completed ?? false,
        watchedSeconds: watchedSeconds ?? 0,
      },
    });

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}

// GET /api/progress?courseId=xxx - Get user's progress for a course
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId");

  if (!courseId) {
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });
  }

  const chapters = await prisma.chapter.findMany({
    where: { courseId },
    select: { id: true },
  });

  const chapterIds = chapters.map((c) => c.id);

  const progress = await prisma.progress.findMany({
    where: {
      userId: session.userId,
      chapterId: { in: chapterIds },
    },
  });

  return NextResponse.json({ progress });
}
