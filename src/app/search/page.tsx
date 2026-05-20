import { db } from "@/lib/db";
import { VideoGrid } from "@/components/video-grid";
import { ActressCard } from "@/components/actress-card";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; actressId?: string }>;
}) {
  const { q, actressId } = await searchParams;

  const where: Prisma.VideoWhereInput = { active: true };
  if (q) where.title = { contains: q };
  if (actressId) where.actressId = actressId;

  const [videos, actresses] = await Promise.all([
    db.video.findMany({
      where,
      select: {
        id: true,
        title: true,
        cover: true,
        points: true,
        duration: true,
        tags: true,
        createdAt: true,
      },
      orderBy: { sortOrder: "asc" },
      take: 48,
    }),
    db.actress.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-white mb-6">
        {q ? `搜索: "${q}"` : actressId ? "按女优筛选" : "全部视频"}
      </h1>

      {actresses.length > 0 && (
        <section className="mb-8">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            <a
              href="/search"
              className={`text-xs px-3 py-1.5 rounded-full shrink-0 ${
                !actressId
                  ? "bg-brand-gold text-black"
                  : "bg-brand-card text-gray-400 hover:text-white"
              }`}
            >
              全部
            </a>
            {actresses.map((a) => (
              <a
                key={a.id}
                href={`/search?actressId=${a.id}`}
                className={`text-xs px-3 py-1.5 rounded-full shrink-0 ${
                  actressId === a.id
                    ? "bg-brand-gold text-black"
                    : "bg-brand-card text-gray-400 hover:text-white"
                }`}
              >
                {a.name}
              </a>
            ))}
          </div>
        </section>
      )}

      {videos.length > 0 ? (
        <VideoGrid videos={videos} />
      ) : (
        <p className="text-center text-gray-500 py-20">没有找到视频</p>
      )}
    </div>
  );
}
