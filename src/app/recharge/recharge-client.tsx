"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, Upload, CheckCircle } from "lucide-react";

interface RechargePlan {
  id: string;
  name: string;
  amountCents: number;
  points: number;
}

export function RechargeClient({ plans }: { plans: RechargePlan[] }) {
  const [step, setStep] = useState<"select" | "pay" | "done">("select");
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null);
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [screenshot, setScreenshot] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCreate = async () => {
    if (!selectedPlan) return;
    setLoading(true);
    setError("");

    const res = await fetch("/api/recharge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: selectedPlan.id }),
    });
    const data = await res.json();
    if (res.ok && data.orderId) {
      setOrderId(data.orderId);
      setStep("pay");
    } else {
      setError(data.error || "创建订单失败");
    }
    setLoading(false);
  };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setScreenshot(data.url);
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (!screenshot) { setError("请先上传支付截图"); return; }
    setLoading(true);
    setError("");

    const res = await fetch(`/api/recharge/${orderId}/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ screenshot }),
    });
    if (res.ok) {
      setStep("done");
    } else {
      const data = await res.json();
      setError(data.error || "提交失败");
    }
    setLoading(false);
  };

  if (step === "done") {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">提交成功</h2>
        <p className="text-gray-400 mb-6">你的充值申请已提交，管理员审核通过后积分自动到账。</p>
        <Link href="/orders" className="inline-flex items-center gap-1 text-brand-gold hover:underline">
          查看订单 &rarr;
        </Link>
      </div>
    );
  }

  if (step === "pay") {
    const price = ((selectedPlan?.amountCents ?? 0) / 100).toFixed(0);
    return (
      <div className="max-w-lg mx-auto px-4 py-6">
        <button onClick={() => setStep("select")} className="text-sm text-gray-500 hover:text-brand-gold mb-4 inline-flex items-center gap-1">
          <ChevronLeft className="h-4 w-4" /> 返回选择
        </button>

        <h1 className="text-xl font-bold text-white mb-6">扫码支付</h1>

        <div className="bg-brand-card border border-gray-800 rounded p-6 text-center space-y-4">
          <p className="text-sm text-gray-400">
            请使用<strong className="text-white">支付宝</strong>扫描下方二维码支付
            <span className="text-brand-gold font-bold text-lg block mt-1">¥{price}</span>
          </p>

          <div className="bg-white mx-auto w-48 h-48 rounded flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uploads/alipay-qr.png"
              alt="支付宝收款码"
              className="w-full h-full object-contain rounded"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
                (e.target as HTMLImageElement).nextElementSibling?.classList.remove("hidden");
              }}
            />
            <span className="hidden text-gray-500 text-xs">
              收款码未设置
            </span>
          </div>

          <div className="text-left space-y-3 pt-4 border-t border-gray-800">
            <p className="text-sm text-white font-medium">支付完成后，上传支付截图</p>

            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={() => { const f = fileRef.current?.files?.[0]; if (f) handleUpload(); }} />

            {!screenshot ? (
              <button onClick={() => fileRef.current?.click()} disabled={uploading}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-600 rounded py-6 text-gray-400 hover:text-white hover:border-brand-gold cursor-pointer transition-colors">
                <Upload className="h-5 w-5" />
                {uploading ? "上传中..." : "点击上传支付截图"}
              </button>
            ) : (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={screenshot} alt="支付截图" className="w-full rounded" />
                <button onClick={() => { setScreenshot(""); if (fileRef.current) fileRef.current.value = ""; }}
                  className="text-xs text-gray-500 hover:text-white">
                  重新上传
                </button>
              </div>
            )}

            <p className="text-xs text-gray-600">
              订单号: {orderId} · {selectedPlan?.name} · {selectedPlan?.points}积分
            </p>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button onClick={handleSubmit} disabled={loading || !screenshot}
              className="w-full bg-brand-red hover:bg-red-700 disabled:bg-gray-700 text-white font-medium py-3 rounded cursor-pointer">
              {loading ? "提交中..." : "提交审核"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // step === "select"
  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-gold mb-6">
        <ChevronLeft className="h-4 w-4" /> 返回首页
      </Link>

      <h1 className="text-xl font-bold text-white mb-6">积分充值</h1>

      <p className="text-sm text-gray-400 mb-4">1元 = 1积分，支付后上传截图，管理员审核通过自动到账</p>

      {plans.length === 0 ? (
        <p className="text-center text-gray-500 py-20">暂无可选充值方案</p>
      ) : (
        <>
          <div className="space-y-3 mb-6">
            {plans.map((plan) => {
              const isSelected = selectedPlan?.id === plan.id;
              const price = (plan.amountCents / 100).toFixed(0);
              return (
                <button key={plan.id} onClick={() => setSelectedPlan(plan)}
                  className={`w-full flex items-center justify-between p-4 rounded border cursor-pointer transition-colors ${
                    isSelected ? "border-brand-gold bg-brand-card" : "border-gray-800 bg-brand-card/50 hover:border-gray-600"
                  }`}>
                  <div className="text-left">
                    <p className="text-white font-medium">{plan.name}</p>
                    <p className="text-sm text-gray-500">{plan.points} 积分</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-brand-gold font-bold text-lg">{price}</span>
                    <span className="text-gray-500 text-sm">元</span>
                  </div>
                </button>
              );
            })}
          </div>

          {error && <p className="text-sm text-red-500 text-center mb-4">{error}</p>}

          <button onClick={handleCreate} disabled={!selectedPlan || loading}
            className="w-full bg-brand-red hover:bg-red-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium py-3 rounded cursor-pointer transition-colors">
            {loading ? "创建订单中..." : "下一步 — 扫码支付"}
          </button>
        </>
      )}
    </div>
  );
}
