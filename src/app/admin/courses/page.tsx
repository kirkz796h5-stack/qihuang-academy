import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createCourse, deleteCourse } from "../actions";
import { formatUSD } from "@/lib/currency";

export default async function AdminCoursesPage() {
  const user = await getSession();
  if (!user) redirect("/login?redirect=/admin");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const courses = await prisma.course.findMany({
    include: { _count: { select: { chapters: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="bg-paper-texture min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/admin" className="text-sm text-ink-light hover:text-cinnabar">← 返回管理后台</Link>
        </div>

        <h1 className="mb-8 text-3xl text-ink" style={{ fontFamily: "var(--font-display)" }}>
          课程管理
        </h1>

        {/* Create Form */}
        <div className="mb-10 border-classical rounded-sm bg-rice-paper-light p-6">
          <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
            新建课程
          </h2>
          <form action={createCourse} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="label-tcm">课程标题 *</label>
              <input name="title" required className="input-tcm" placeholder="如：中医基础理论" />
            </div>
            <div>
              <label className="label-tcm">副标题</label>
              <input name="subtitle" className="input-tcm" placeholder="如：零基础入门中医" />
            </div>
            <div className="md:col-span-2">
              <label className="label-tcm">课程简介 *</label>
              <textarea name="description" required rows={3} className="input-tcm" placeholder="详细描述课程内容..." />
            </div>
            <div>
              <label className="label-tcm">主讲老师 *</label>
              <input name="teacher" required className="input-tcm" placeholder="如：张教授" />
            </div>
            <div>
              <label className="label-tcm">老师简介</label>
              <input name="teacherBio" className="input-tcm" placeholder="如：北京中医药大学教授" />
            </div>
            <div>
              <label className="label-tcm">分类</label>
              <select name="category" className="input-tcm">
                <option value="theory">中医理论</option>
                <option value="acupuncture">针灸推拿</option>
                <option value="herbs">中药方剂</option>
                <option value="diagnosis">辨证论治</option>
                <option value="wellness">养生保健</option>
                <option value="general">综合</option>
              </select>
            </div>
            <div>
              <label className="label-tcm">价格（元）</label>
              <input name="price" type="number" step="0.01" defaultValue="0" className="input-tcm" />
            </div>
            <div>
              <label className="label-tcm">原价（元）</label>
              <input name="originalPrice" type="number" step="0.01" className="input-tcm" placeholder="可选" />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">创建课程</button>
            </div>
          </form>
        </div>

        {/* Course List */}
        <h2 className="mb-4 text-lg font-bold text-ink" style={{ fontFamily: "var(--font-display)" }}>
          已有课程（{courses.length}）
        </h2>
        <div className="space-y-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex items-center gap-4 rounded-sm border border-gold/20 bg-rice-paper-light p-4"
            >
              <div
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-sm text-lg text-rice-paper-light"
                style={{ background: "linear-gradient(135deg, #A23B2E 0%, #7D2D22 100%)", fontFamily: "var(--font-brush)" }}
              >
                {course.title.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <Link href={`/admin/courses/${course.id}`} className="font-bold text-ink hover:text-cinnabar">
                  {course.title}
                </Link>
                <p className="text-xs text-ink-light">
                  {course.teacher} · {formatUSD(course.price)} · {course._count.chapters} 节
                </p>
              </div>
              <Link
                href={`/admin/courses/${course.id}`}
                className="rounded-sm border border-indigo-blue/30 px-3 py-1.5 text-xs font-bold text-indigo-blue hover:bg-indigo-blue/5"
              >
                管理章节
              </Link>
              <form action={deleteCourse}>
                <input type="hidden" name="id" value={course.id} />
                <button
                  type="submit"
                  className="rounded-sm border border-cinnabar/30 px-3 py-1.5 text-xs font-bold text-cinnabar hover:bg-cinnabar/5"
                >
                  删除
                </button>
              </form>
            </div>
          ))}
          {courses.length === 0 && (
            <div className="py-8 text-center text-ink-light">还没有创建任何课程</div>
          )}
        </div>
      </div>
    </div>
  );
}
