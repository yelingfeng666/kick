import Link from "next/link";
import { db } from "@/lib/db";
import { VideoGrid } from "@/components/video-grid";
import { ActressCard } from "@/components/actress-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [actresses, videosData] = await Promise.all([
    db.actress.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { videos: { where: { active: true } } } } },
    }),
    db.video.findMany({
      where: { active: true },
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
      take: 24,
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {actresses.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-lg font-semibold text-white">女优名录</h2>
            <Link href="/search" className="text-xs text-gray-500 hover:text-brand-gold">
              查看全部 &rarr;
            </Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {actresses.map((a) => (
              <ActressCard
                key={a.id}
                id={a.id}
                name={a.name}
                avatar={a.avatar}
                videoCount={a._count.videos}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">最新视频</h2>
          <Link href="/search" className="text-xs text-gray-500 hover:text-brand-gold">
            更多 &rarr;
          </Link>
        </div>
        <VideoGrid videos={videosData} />
      </section>
    </div>
  );
}
