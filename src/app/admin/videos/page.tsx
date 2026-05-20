import { db } from "@/lib/db";
import { AdminVideoList } from "./video-list";

export const dynamic = "force-dynamic";

export default async function AdminVideos() {
  const [videos, actresses] = await Promise.all([
    db.video.findMany({
      orderBy: { sortOrder: "asc" },
      include: { actress: { select: { name: true } } },
    }),
    db.actress.findMany({ where: { active: true } }),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">视频管理</h1>
      <AdminVideoList videos={videos} actresses={actresses} />
    </div>
  );
}
