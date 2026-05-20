"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface PanLinkViewProps {
  panUrl: string;
  panCode: string;
}

export function PanLinkView({ panUrl, panCode }: PanLinkViewProps) {
  const [copied, setCopied] = useState<"url" | "code" | null>(null);

  const copyText = async (text: string, type: "url" | "code") => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-3 p-4 bg-brand-darker rounded border border-brand-gold/20">
      <h4 className="text-sm font-medium text-brand-gold">网盘链接</h4>

      <div className="space-y-1">
        <span className="text-xs text-gray-500">链接地址</span>
        <div className="flex items-center gap-2">
          <code className="flex-1 text-xs text-gray-300 bg-brand-dark rounded px-3 py-2 break-all">
            {panUrl}
          </code>
          <button
            onClick={() => copyText(panUrl, "url")}
            className="shrink-0 p-2 text-gray-400 hover:text-brand-gold cursor-pointer"
          >
            {copied === "url" ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <span className="text-xs text-gray-500">提取码</span>
        <div className="flex items-center gap-2">
          <code className="flex-1 text-sm font-mono text-brand-gold bg-brand-dark rounded px-3 py-2">
            {panCode}
          </code>
          <button
            onClick={() => copyText(panCode, "code")}
            className="shrink-0 p-2 text-gray-400 hover:text-brand-gold cursor-pointer"
          >
            {copied === "code" ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
