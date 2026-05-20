"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { ActressForm } from "./actress-form";

interface Actress {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  tags: string;
  sortOrder: number;
  active: boolean;
  _count: { videos: number };
}

export function AdminActressList({ actresses }: { actresses: Actress[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);

  const toggleActive = async (id: string, current: boolean) => {
    await fetch(`/api/admin/actresses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !current }),
    });
    router.refresh();
  };

  const [deleteError, setDeleteError] = useState("");

  const deleteActress = async (id: string, name: string) => {
    if (!confirm(`确定要删除「${name}」及其所有视频和购买记录吗？此操作不可撤销。`)) return;
    setDeleteError("");
    const res = await fetch(`/api/admin/actresses/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { setDeleteError(data.error || "删除失败"); return; }
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <ActressForm edit={editingId ? actresses.find((a) => a.id === editingId) : undefined} />

      {deleteError && (
        <p className="text-sm text-red-500 bg-red-900/20 border border-red-800 rounded px-4 py-2">{deleteError}</p>
      )}

      {actresses.map((a) =>
        editingId === a.id ? null : (
          <div key={a.id} className="flex items-center gap-4 bg-brand-card border border-gray-800 rounded p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={a.avatar || "/placeholder-avatar.svg"}
              alt={a.name}
              className="w-12 h-12 rounded-full object-cover shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium">{a.name}</p>
              <p className="text-xs text-gray-500">
                {a._count.videos} 部作品 · 排序: {a.sortOrder}
                {a.active ? "" : " · 已隐藏"}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setEditingId(a.id)}
                className="text-xs px-2 py-1 rounded bg-brand-card border border-gray-700 text-gray-400 hover:text-white cursor-pointer inline-flex items-center gap-1"
              >
                <Pencil className="h-3 w-3" /> 编辑
              </button>
              <button onClick={() => toggleActive(a.id, a.active)}
                className="text-xs px-2 py-1 rounded bg-brand-card border border-gray-700 text-gray-400 hover:text-white cursor-pointer">
                {a.active ? "隐藏" : "显示"}
              </button>
              <button onClick={() => deleteActress(a.id, a.name)}
                className="text-xs px-2 py-1 rounded bg-red-900/30 border border-red-800 text-red-400 hover:text-red-300 cursor-pointer">
                删除
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
