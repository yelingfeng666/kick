import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminUsers() {
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true, purchases: true } },
    },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">用户管理</h1>

      <div className="space-y-3">
        {users.map((u) => (
          <div key={u.id} className="bg-brand-card border border-gray-800 rounded p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">{u.phone}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {u.role === "admin" && (
                    <span className="bg-brand-red/20 text-brand-red px-1.5 py-0.5 rounded mr-2">管理员</span>
                  )}
                  积分: <span className="text-brand-gold">{u.points}</span>
                  <span className="mx-2">|</span>
                  {u._count.orders} 笔订单
                  <span className="mx-2">|</span>
                  {u._count.purchases} 次购买
                </p>
              </div>
              <span className="text-xs text-gray-500">
                {new Date(u.createdAt).toLocaleDateString("zh-CN")} 注册
              </span>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && (
        <p className="text-center text-gray-500 py-20">暂无用户</p>
      )}
    </div>
  );
}
