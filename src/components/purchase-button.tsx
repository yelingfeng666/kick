"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { PanLinkView } from "./pan-link-view";

interface PurchaseButtonProps {
  videoId: string;
  videoTitle: string;
  points: number;
}

export function PurchaseButton({ videoId, videoTitle, points }: PurchaseButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [panData, setPanData] = useState<{ panUrl: string; panCode: string } | null>(null);
  const [error, setError] = useState("");

  const userPoints = (session?.user as any)?.points ?? 0;
  const canAfford = userPoints >= points;

  const handlePurchase = async () => {
    if (!session) {
      router.push("/login");
      return;
    }

    if (!confirm(`确认购买「${videoTitle}」？\n将消耗 ${points} 积分，购买后不可退款。`)) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/videos/${videoId}/purchase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "购买失败");
        return;
      }

      setPanData({ panUrl: data.panUrl, panCode: data.panCode });
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {!panData ? (
        <>
          <button
            onClick={handlePurchase}
            disabled={loading || (!canAfford && !!session)}
            className="w-full flex items-center justify-center gap-2 bg-brand-red hover:bg-red-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-3 px-6 rounded transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-5 w-5" />
            {loading ? "处理中..." : `购买 — ${points} 积分`}
          </button>

          {session && !canAfford && (
            <p className="text-sm text-center text-gray-500">
              积分不足，当前 {userPoints} 积分，
              <button
                onClick={() => router.push("/recharge")}
                className="text-brand-gold hover:underline cursor-pointer"
              >
                去充值
              </button>
            </p>
          )}

          {error && (
            <p className="text-sm text-center text-red-500">{error}</p>
          )}
        </>
      ) : (
        <div>
          <p className="text-sm text-green-500 mb-3 text-center">
            购买成功！以下是 {videoTitle} 的下载信息：
          </p>
          <PanLinkView panUrl={panData.panUrl} panCode={panData.panCode} />
        </div>
      )}
    </div>
  );
}
