import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { points: true },
  });

  return NextResponse.json({ points: user?.points ?? 0 });
}
