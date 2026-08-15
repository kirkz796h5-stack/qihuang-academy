"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function requireAdmin() {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") {
    redirect("/login");
  }
  return user;
}

// ===== Course Actions =====

export async function createCourse(formData: FormData) {
  await requireAdmin();
  const title = formData.get("title") as string;
  const subtitle = (formData.get("subtitle") as string) || null;
  const description = formData.get("description") as string;
  const teacher = formData.get("teacher") as string;
  const teacherBio = (formData.get("teacherBio") as string) || null;
  const category = formData.get("category") as string;
  const price = parseFloat(formData.get("price") as string) || 0;
  const originalPrice = formData.get("originalPrice")
    ? parseFloat(formData.get("originalPrice") as string)
    : null;

  await prisma.course.create({
    data: {
      title,
      subtitle,
      description,
      teacher,
      teacherBio,
      category,
      price,
      originalPrice,
    },
  });

  revalidatePath("/admin/courses");
  revalidatePath("/courses");
}

export async function deleteCourse(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  await prisma.course.delete({ where: { id } });
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
}

export async function createChapter(formData: FormData) {
  await requireAdmin();
  const courseId = formData.get("courseId") as string;
  const title = formData.get("title") as string;
  const description = (formData.get("description") as string) || null;
  const videoUrl = (formData.get("videoUrl") as string) || "";
  const duration = parseInt(formData.get("duration") as string) || 0;
  const isFree = formData.get("isFree") === "on";

  const lastChapter = await prisma.chapter.findFirst({
    where: { courseId },
    orderBy: { sortOrder: "desc" },
  });

  await prisma.chapter.create({
    data: {
      courseId,
      title,
      description,
      videoUrl,
      duration,
      isFree,
      sortOrder: (lastChapter?.sortOrder ?? 0) + 1,
    },
  });

  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}`);
}

export async function deleteChapter(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  const courseId = formData.get("courseId") as string;
  await prisma.chapter.delete({ where: { id } });
  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/courses/${courseId}`);
}

// ===== Column Actions =====

export async function createColumn(formData: FormData) {
  await requireAdmin();
  const title = formData.get("title") as string;
  const subtitle = (formData.get("subtitle") as string) || null;
  const description = formData.get("description") as string;
  const author = formData.get("author") as string;
  const authorBio = (formData.get("authorBio") as string) || null;
  const category = formData.get("category") as string;
  const price = parseFloat(formData.get("price") as string) || 0;
  const originalPrice = formData.get("originalPrice")
    ? parseFloat(formData.get("originalPrice") as string)
    : null;

  await prisma.column.create({
    data: {
      title,
      subtitle,
      description,
      author,
      authorBio,
      category,
      price,
      originalPrice,
    },
  });

  revalidatePath("/admin/columns");
  revalidatePath("/columns");
}

export async function deleteColumn(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  await prisma.column.delete({ where: { id } });
  revalidatePath("/admin/columns");
  revalidatePath("/columns");
}

export async function createArticle(formData: FormData) {
  await requireAdmin();
  const columnId = formData.get("columnId") as string;
  const title = formData.get("title") as string;
  const summary = formData.get("summary") as string;
  const content = formData.get("content") as string;
  const isFree = formData.get("isFree") === "on";

  const lastArticle = await prisma.article.findFirst({
    where: { columnId },
    orderBy: { sortOrder: "desc" },
  });

  await prisma.article.create({
    data: {
      columnId,
      title,
      summary,
      content,
      isFree,
      sortOrder: (lastArticle?.sortOrder ?? 0) + 1,
    },
  });

  revalidatePath(`/admin/columns/${columnId}`);
  revalidatePath(`/columns/${columnId}`);
}

export async function deleteArticle(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  const columnId = formData.get("columnId") as string;
  await prisma.article.delete({ where: { id } });
  revalidatePath(`/admin/columns/${columnId}`);
  revalidatePath(`/columns/${columnId}`);
}
