import { db } from "@/lib/db";
import { VideoGrid } from "@/components/video-grid";
import { ActressCard } from "@/components/actress-card";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ActressPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const actress = await db.actress.findUnique({ where: { id } });

  if (!actress) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white mb-4">女优未找到</h1>
        <Link href="/" className="text-brand-gold hover:underline">
          返回首页
        </Link>
      </div>
    );
  }

  const videos = await db.video.findMany({
    where: { actressId: id, active: true },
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
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-gold mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        返回首页
      </Link>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-brand-gold shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={actress.avatar || "/placeholder-avatar.svg"}
            alt={actress.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{actress.name}</h1>
          {actress.bio && (
            <p className="text-sm text-gray-400 mt-1">{actress.bio}</p>
          )}
          <p className="text-sm text-gray-500 mt-1">共 {videos.length} 部作品</p>
        </div>
      </div>

      <VideoGrid videos={videos} />
    </div>
  );
}
