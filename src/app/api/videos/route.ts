import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const actressId = searchParams.get("actressId");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 24;

  const where: Prisma.VideoWhereInput = { active: true };
  if (q) where.title = { contains: q };
  if (actressId) where.actressId = actressId;

  const [videos, total] = await Promise.all([
    db.video.findMany({
      where,
      select: {
        id: true,
        title: true,
        cover: true,
        points: true,
        duration: true,
        tags: true,
        createdAt: true,
        actressId: true,
      },
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.video.count({ where }),
  ]);

  return NextResponse.json({ videos, total, page, totalPages: Math.ceil(total / limit) });
}
