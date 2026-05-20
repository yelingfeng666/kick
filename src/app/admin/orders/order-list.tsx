"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Order {
  id: string;
  userId: string;
  type: string;
  amountCents: number;
  tradeNo: string;
  status: string;
  screenshot?: string;
  createdAt: Date;
  user: { phone: string };
  purchases: { video: { title: string } }[];
}

export function AdminOrderList({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [reviewMsg, setReviewMsg] = useState("");

  const pendingOrders = orders.filter((o) => o.status === "pending_review");
  const doneOrders = orders.filter((o) => o.status !== "pending_review");

  const approve = async (tradeNo: string, points: number) => {
    const res = await fetch(`/api/admin/orders/${tradeNo}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve", points }),
    });
    if (res.ok) {
      setReviewMsg("审核通过，积分已到账");
      router.refresh();
    }
  };

  const deny = async (tradeNo: string) => {
    const res = await fetch(`/api/admin/orders/${tradeNo}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "deny" }),
    });
    if (res.ok) {
      setReviewMsg("已拒绝");
      router.refresh();
    }
  };

  return (
    <div>
      {reviewMsg && (
        <p className="text-sm text-green-500 bg-green-900/20 border border-green-800 rounded px-4 py-2 mb-4">{reviewMsg}</p>
      )}

      {/* Pending review */}
      {pendingOrders.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-brand-gold mb-4">
            待审核 ({pendingOrders.length})
          </h2>
          <div className="space-y-4">
            {pendingOrders.map((o) => (
              <div key={o.id} className="bg-brand-card border border-brand-gold/30 rounded p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-yellow-900/30 text-yellow-400 text-xs px-2 py-0.5 rounded">
                        待审核
                      </span>
                      <span className="text-sm text-gray-300">
                        用户: {o.user?.phone} · ¥{(o.amountCents / 100).toFixed(0)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(o.createdAt).toLocaleString("zh-CN")}
                      </span>
                    </div>

                    {o.screenshot && (
                      <div className="mt-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={o.screenshot}
                          alt="支付截图"
                          className="w-40 h-auto rounded border border-gray-700 cursor-pointer hover:opacity-80"
                          onClick={() => setPreviewImg(o.screenshot || null)}
                        />
                      </div>
                    )}

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => approve(o.tradeNo, Math.round(o.amountCents / 100))}
                        className="bg-green-700 hover:bg-green-600 text-white text-sm px-4 py-1.5 rounded cursor-pointer"
                      >
                        通过（加积分）
                      </button>
                      <button
                        onClick={() => deny(o.tradeNo)}
                        className="bg-gray-700 hover:bg-gray-600 text-white text-sm px-4 py-1.5 rounded cursor-pointer"
                      >
                        拒绝
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Done orders */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">全部订单</h2>
        <div className="space-y-3">
          {doneOrders.map((o) => (
            <div key={o.id} className="bg-brand-card border border-gray-800 rounded p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    o.type === "recharge" ? "bg-green-900/30 text-green-400" : "bg-blue-900/30 text-blue-400"
                  }`}>
                    {o.type === "recharge" ? "充值" : "购买"}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    o.status === "paid" ? "bg-green-900/30 text-green-400"
                    : o.status === "denied" ? "bg-red-900/30 text-red-400"
                    : "bg-yellow-900/30 text-yellow-400"
                  }`}>
                    {o.status === "paid" ? "已通过" : o.status === "denied" ? "已拒绝" : o.status}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(o.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>
              <div className="text-sm text-gray-300">
                用户: {o.user?.phone || o.userId} · 编号: {o.tradeNo}
                {o.amountCents > 0 && (
                  <span className="ml-4 text-brand-gold">¥{(o.amountCents / 100).toFixed(2)}</span>
                )}
              </div>
              {o.purchases.length > 0 && (
                <div className="mt-2 text-sm text-gray-400">
                  购买: {o.purchases.map((p) => p.video.title).join(", ")}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {orders.length === 0 && <p className="text-center text-gray-500 py-20">暂无订单</p>}

      {/* Screenshot preview modal */}
      {previewImg && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center cursor-pointer"
          onClick={() => setPreviewImg(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewImg} alt="预览" className="max-w-[90vw] max-h-[90vh] rounded" />
        </div>
      )}
    </div>
  );
}
