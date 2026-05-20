import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const actresses = await db.actress.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { videos: { where: { active: true } } } } },
  });
  return NextResponse.json(actresses);
}
