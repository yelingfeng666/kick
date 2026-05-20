import { db } from "@/lib/db";
import { BarChart3, Users, Video, ShoppingCart } from "lucide-react";
import { QrUpload } from "./qr-upload";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [userCount, actressCount, videoCount, orderCount, revenue, pendingCount] =
    await Promise.all([
      db.user.count({ where: { role: "user" } }),
      db.actress.count(),
      db.video.count(),
      db.order.count({ where: { status: "paid" } }),
      db.order.aggregate({
        where: { status: "paid", type: "recharge" },
        _sum: { amountCents: true },
      }),
      db.order.count({ where: { status: "pending_review" } }),
    ]);

  const totalRevenue = (revenue._sum.amountCents ?? 0) / 100;

  const stats = [
    { label: "用户数", value: userCount, icon: Users, color: "text-blue-400" },
    { label: "女优数", value: actressCount, icon: BarChart3, color: "text-pink-400" },
    { label: "视频数", value: videoCount, icon: Video, color: "text-green-400" },
    { label: "订单数", value: orderCount, icon: ShoppingCart, color: "text-yellow-400" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">管理概览</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.label} className="bg-brand-card border border-gray-800 rounded p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <span className="text-sm text-gray-400">{s.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-brand-card border border-gray-800 rounded p-6">
          <h2 className="text-lg font-semibold text-white mb-2">收入概览</h2>
          <p className="text-3xl font-bold text-brand-gold">
            ¥{totalRevenue.toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            充值订单总收入
            {pendingCount > 0 && (
              <span className="text-yellow-400 ml-2">· {pendingCount} 笔待审核</span>
            )}
          </p>
        </div>

        <QrUpload />
      </div>
    </div>
  );
}
