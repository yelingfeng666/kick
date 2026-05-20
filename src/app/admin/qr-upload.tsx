"use client";

import { useState, useRef } from "react";
import { Upload, Check } from "lucide-react";

export function QrUpload() {
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    setMsg("");

    const fd = new FormData();
    fd.append("file", file);

    const uploadRes = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const uploadData = await uploadRes.json();

    if (!uploadData.url) {
      setMsg("上传失败");
      setUploading(false);
      return;
    }

    // Copy to fixed path alipay-qr.png via a simple rename approach
    // For simplicity, we just tell the admin to use the uploads page
    // Actually, let's save to the public path directly
    const res = await fetch("/api/admin/qr-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: uploadData.url }),
    });

    if (res.ok) {
      setMsg("收款码已更新");
    } else {
      setMsg("更新失败");
    }
    setUploading(false);
  };

  return (
    <div className="bg-brand-card border border-gray-800 rounded p-6">
      <h2 className="text-lg font-semibold text-white mb-4">支付宝收款码</h2>
      <p className="text-sm text-gray-400 mb-3">
        用户充值时会看到这个收款码。请上传你的支付宝个人收款码。
      </p>

      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/uploads/alipay-qr.png?t=${Date.now()}`}
          alt="收款码"
          className="w-24 h-24 rounded border border-gray-700 object-contain bg-white"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={() => {
              const f = fileRef.current?.files?.[0];
              if (f) handleUpload();
            }}
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 bg-brand-red hover:bg-red-700 disabled:bg-gray-700 text-white text-sm px-4 py-2 rounded cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            {uploading ? "上传中..." : "更换收款码"}
          </button>

          {msg && (
            <p className="text-sm text-green-500 mt-2 flex items-center gap-1">
              <Check className="h-3.5 w-3.5" /> {msg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
