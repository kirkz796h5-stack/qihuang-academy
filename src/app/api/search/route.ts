import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatUSD } from "@/lib/currency";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);

  if (!q || q.length < 1) {
    return NextResponse.json({ results: [], total: 0 });
  }

  const [courses, columns, articles] = await Promise.all([
    prisma.course.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: q } },
          { subtitle: { contains: q } },
          { description: { contains: q } },
          { teacher: { contains: q } },
          { titleEn: { contains: q } },
          { subtitleEn: { contains: q } },
          { descriptionEn: { contains: q } },
          { teacherEn: { contains: q } },
        ],
      },
      select: { id: true, title: true, titleEn: true, subtitle: true, subtitleEn: true, teacher: true, teacherEn: true, price: true, category: true },
      take: limit,
    }),
    prisma.column.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: q } },
          { subtitle: { contains: q } },
          { description: { contains: q } },
          { author: { contains: q } },
          { titleEn: { contains: q } },
          { subtitleEn: { contains: q } },
          { descriptionEn: { contains: q } },
          { authorEn: { contains: q } },
        ],
      },
      select: { id: true, title: true, titleEn: true, subtitle: true, subtitleEn: true, author: true, authorEn: true, price: true },
      take: limit,
    }),
    prisma.article.findMany({
      where: {
        column: { isPublished: true },
        OR: [
          { title: { contains: q } },
          { excerpt: { contains: q } },
          { titleEn: { contains: q } },
          { excerptEn: { contains: q } },
        ],
      },
      select: { id: true, title: true, titleEn: true, excerpt: true, excerptEn: true, columnId: true, isFree: true },
      take: limit,
    }),
  ]);

  const results = [
    ...courses.map((c) => ({
      type: "course" as const,
      id: c.id,
      title: c.title,
      titleEn: c.titleEn,
      subtitle: c.subtitle || `${c.teacher} · ${formatUSD(c.price)}`,
    })),
    ...columns.map((c) => ({
      type: "column" as const,
      id: c.id,
      title: c.title,
      titleEn: c.titleEn,
      subtitle: c.subtitle || `${c.author} · ${formatUSD(c.price)}`,
    })),
    ...articles.map((a) => ({
      type: "article" as const,
      id: `${a.columnId}/${a.id}`,
      title: a.title,
      titleEn: a.titleEn,
      subtitle: a.excerpt?.slice(0, 60) || "",
    })),
  ];

  return NextResponse.json({ results, total: results.length });
}
