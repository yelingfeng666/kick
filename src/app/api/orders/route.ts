import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const purchases = await db.purchase.findMany({
    where: { userId },
    include: { video: { select: { title: true, cover: true, panUrl: true, panCode: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(purchases);
}
