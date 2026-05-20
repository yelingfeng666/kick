import { auth } from "@/lib/auth.config";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { RechargeClient } from "./recharge-client";

export const dynamic = "force-dynamic";

export default async function RechargePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const plans = await db.rechargePlan.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return <RechargeClient plans={plans} />;
}
