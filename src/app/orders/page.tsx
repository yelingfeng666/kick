import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = (session.user as any).id;

  const [purchases, rechargeOrders] = await Promise.all([
    db.purchase.findMany({
      where: { userId },
      include: {
        video: { select: { id: true, title: true, cover: true, panUrl: true, panCode: true } },
        order: { select: { tradeNo: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.order.findMany({
      where: { userId, type: "recharge" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const statusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "denied":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "pending_review":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const statusText = (status: string) => {
    switch (status) {
      case "paid": return "已通过";
      case "denied": return "已拒绝";
      case "pending_review": return "审核中";
      default: return status;
    }
  };

  const hasOrders = purchases.length > 0 || rechargeOrders.length > 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-gold mb-6">
        <ChevronLeft className="h-4 w-4" /> 返回首页
      </Link>

      <h1 className="text-xl font-bold text-white mb-6">购买记录</h1>

      {!hasOrders ? (
        <p className="text-gray-500 text-center py-20">暂无记录</p>
      ) : (
        <div className="space-y-6">
          {/* 充值订单 */}
          {rechargeOrders.length > 0 && (
            <section>
              <h2 className="text-sm font-medium text-gray-400 mb-3">充值记录</h2>
              <div className="space-y-3">
                {rechargeOrders.map((o) => (
                  <div key={o.id} className="flex items-center justify-between bg-brand-card rounded p-4 border border-gray-800">
                    <div className="flex items-center gap-3">
                      {statusIcon(o.status)}
                      <div>
                        <p className="text-white text-sm font-medium">
                          ¥{(o.amountCents / 100).toFixed(0)} 充值
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(o.createdAt).toLocaleString("zh-CN")}
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      o.status === "paid" ? "bg-green-900/30 text-green-400" :
                      o.status === "denied" ? "bg-red-900/30 text-red-400" :
                      "bg-yellow-900/30 text-yellow-400"
                    }`}>
                      {statusText(o.status)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 购买订单 */}
          {purchases.length > 0 && (
            <section>
              <h2 className="text-sm font-medium text-gray-400 mb-3">购买记录</h2>
              <div className="space-y-4">
                {purchases.map((p) => (
                  <div key={p.id} className="flex gap-4 bg-brand-card rounded p-4 border border-gray-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.video.cover || "/placeholder-cover.svg"}
                      alt={p.video.title}
                      className="w-20 h-auto object-cover rounded shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link href={`/video/${p.video.id}`} className="text-sm font-medium text-white hover:text-brand-gold">
                        {p.video.title}
                      </Link>
                      <p className="text-xs text-gray-500 mt-1">
                        消耗 {p.pointsSpent} 积分 · {new Date(p.createdAt).toLocaleDateString("zh-CN")}
                      </p>
                      {p.video.panUrl && (
                        <div className="mt-2 text-xs">
                          <span className="text-gray-500">网盘链接: </span>
                          <code className="text-gray-300 bg-brand-dark px-1 py-0.5 rounded">{p.video.panUrl}</code>
                        </div>
                      )}
                      {p.video.panCode && (
                        <div className="mt-1 text-xs">
                          <span className="text-gray-500">提取码: </span>
                          <code className="text-brand-gold bg-brand-dark px-1 py-0.5 rounded">{p.video.panCode}</code>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
