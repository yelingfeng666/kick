import { db } from "@/lib/db";
import { VideoCard } from "@/components/video-card";
import { PurchaseButton } from "@/components/purchase-button";
import Link from "next/link";
import { ChevronLeft, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const video = await db.video.findUnique({
    where: { id },
    include: {
      actress: { select: { id: true, name: true } },
    },
  });

  if (!video) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-white mb-4">视频未找到</h1>
        <Link href="/" className="text-brand-gold hover:underline">
          返回首页
        </Link>
      </div>
    );
  }

  const tags: string[] = JSON.parse(video.tags || "[]");

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-gold mb-6"
      >
        <ChevronLeft className="h-4 w-4" />
        返回首页
      </Link>

      <div className="grid md:grid-cols-[320px_1fr] gap-8">
        <div className="relative aspect-[3/4] bg-brand-card rounded overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={video.cover || "/placeholder-cover.svg"}
            alt={video.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-white mb-2">{video.title}</h1>

          {video.actress && (
            <Link
              href={`/actress/${video.actress.id}`}
              className="text-brand-gold hover:underline text-sm mb-4"
            >
              {video.actress.name}
            </Link>
          )}

          <div className="flex items-center gap-6 text-sm text-gray-400 mb-4">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {video.duration}
            </span>
            <span className="text-brand-gold text-lg font-semibold">
              {video.points} 积分
            </span>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {tags.map((t) => (
                <span key={t} className="text-xs bg-brand-card text-gray-400 px-2 py-1 rounded">
                  {t}
                </span>
              ))}
            </div>
          )}

          <div className="mt-auto pt-6 border-t border-gray-800">
            <PurchaseButton
              videoId={video.id}
              videoTitle={video.title}
              points={video.points}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
