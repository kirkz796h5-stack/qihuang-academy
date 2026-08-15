import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://qihuang.academy";

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/courses`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/columns`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/register`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.4 },
  ];

  const [courses, columns] = await Promise.all([
    prisma.course.findMany({
      where: { isPublished: true },
      select: { id: true, updatedAt: true },
    }),
    prisma.column.findMany({
      where: { isPublished: true },
      select: { id: true, updatedAt: true },
    }),
  ]);

  const coursePages: MetadataRoute.Sitemap = courses.map((c) => ({
    url: `${baseUrl}/courses/${c.id}`,
    lastModified: c.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const columnPages: MetadataRoute.Sitemap = columns.map((c) => ({
    url: `${baseUrl}/columns/${c.id}`,
    lastModified: c.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const articles = await prisma.article.findMany({
    where: { column: { isPublished: true } },
    select: { id: true, columnId: true, createdAt: true },
  });

  const articlePages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${baseUrl}/columns/${a.columnId}/${a.id}`,
    lastModified: a.createdAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...coursePages, ...columnPages, ...articlePages];
}
