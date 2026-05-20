import { db } from "@/lib/db";
import { AdminOrderList } from "./order-list";

export const dynamic = "force-dynamic";

export default async function AdminOrders() {
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, userId: true, type: true, amountCents: true, tradeNo: true, status: true,
      screenshot: true, createdAt: true,
      user: { select: { phone: true } },
      purchases: {
        select: { video: { select: { title: true } } },
      },
    },
    take: 100,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">订单管理</h1>
      <AdminOrderList orders={orders} />
    </div>
  );
}
