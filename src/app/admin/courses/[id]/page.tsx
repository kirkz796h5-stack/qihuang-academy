import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createChapter, deleteChapter } from "../../actions";

export default async function AdminCourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: { chapters: { orderBy: { sortOrder: "asc" } } },
  });

  if (!course) notFound();

  return (
    <div className="bg-paper-texture min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <Link href="/admin/courses" className="text-sm text-ink-light hover:text-cinnabar">← 返回课程列表</Link>
        </div>

        <h1 className="mb-2 text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
          {course.title}
        </h1>
        <p className="mb-8 text-ink-light">管理课程章节</p>

        {/* Add Chapter Form */}
        <div className="mb-8 border-classical rounded-sm bg-rice-paper-light p-6">
          <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
            添加章节
          </h2>
          <form action={createChapter} className="space-y-4">
            <input type="hidden" name="courseId" value={course.id} />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label-tcm">章节标题 *</label>
                <input name="title" required className="input-tcm" placeholder="如：第一讲 阴阳学说" />
              </div>
              <div>
                <label className="label-tcm">视频链接</label>
                <input name="videoUrl" className="input-tcm" placeholder="https://..." />
              </div>
              <div>
                <label className="label-tcm">时长（分钟）</label>
                <input name="duration" type="number" defaultValue="0" className="input-tcm" />
              </div>
              <div>
                <label className="label-tcm">免费试看</label>
                <label className="flex items-center gap-2 pt-2">
                  <input type="checkbox" name="isFree" className="h-4 w-4" />
                  <span className="text-sm text-ink-light">设为免费试看章节</span>
                </label>
              </div>
              <div className="md:col-span-2">
                <label className="label-tcm">章节简介</label>
                <textarea name="description" rows={2} className="input-tcm" placeholder="章节内容概述..." />
              </div>
            </div>
            <button type="submit" className="btn-primary">添加章节</button>
          </form>
        </div>

        {/* Chapter List */}
        <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
          章节列表（{course.chapters.length}）
        </h2>
        <div className="space-y-3">
          {course.chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              className="flex items-center gap-4 rounded-sm border border-gold/20 bg-rice-paper-light p-4"
            >
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm bg-cinnabar text-sm font-bold text-rice-paper-light">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-ink">{chapter.title}</h3>
                  {chapter.isFree && (
                    <span className="rounded-sm bg-bamboo/15 px-2 py-0.5 text-xs font-bold text-bamboo">试看</span>
                  )}
                </div>
                <p className="text-xs text-ink-light">
                  {chapter.duration} 分钟
                  {chapter.videoUrl && ` · ${chapter.videoUrl}`}
                </p>
              </div>
              <form action={deleteChapter}>
                <input type="hidden" name="id" value={chapter.id} />
                <input type="hidden" name="courseId" value={course.id} />
                <button
                  type="submit"
                  className="rounded-sm border border-cinnabar/30 px-3 py-1.5 text-xs font-bold text-cinnabar hover:bg-cinnabar/5"
                >
                  删除
                </button>
              </form>
            </div>
          ))}
          {course.chapters.length === 0 && (
            <div className="py-8 text-center text-ink-light">还没有添加任何章节</div>
          )}
        </div>
      </div>
    </div>
  );
}
