import { db } from "@/lib/db";
import { AdminActressList } from "./actress-list";

export const dynamic = "force-dynamic";

export default async function AdminActresses() {
  const actresses = await db.actress.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { videos: true } } },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">女优管理</h1>
      <AdminActressList actresses={actresses} />
    </div>
  );
}
