import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "admin") {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { name, avatar, bio, sortOrder } = await request.json();
  if (!name) {
    return NextResponse.json({ error: "姓名必填" }, { status: 400 });
  }

  const actress = await db.actress.create({
    data: {
      name,
      avatar: avatar || "",
      bio: bio || "",
      sortOrder: sortOrder || 0,
    },
  });

  return NextResponse.json(actress);
}
