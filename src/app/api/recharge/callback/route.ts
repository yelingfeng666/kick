import { db } from "@/lib/db";
import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const tradeNo = request.nextUrl.searchParams.get("tradeNo");
  const points = parseInt(request.nextUrl.searchParams.get("points") || "0");

  if (!tradeNo || !points) {
    return new NextResponse("Missing params", { status: 400 });
  }

  const order = await db.order.findUnique({ where: { tradeNo } });
  if (!order || order.status !== "pending") {
    return new NextResponse("Invalid order", { status: 400 });
  }

  await db.$transaction([
    db.order.update({
      where: { tradeNo },
      data: { status: "paid" },
    }),
    db.user.update({
      where: { id: order.userId },
      data: { points: { increment: points } },
    }),
  ]);

  return NextResponse.redirect(
    new URL("/orders", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")
  );
}
