"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { VideoForm } from "./video-form";

interface Video {
  id: string;
  title: string;
  cover: string;
  points: number;
  duration: string;
  tags: string;
  panUrl: string;
  panCode: string;
  active: boolean;
  actressId: string;
  sortOrder: number;
  actress: { name: string };
}

interface Actress {
  id: string;
  name: string;
}

export function AdminVideoList({ videos, actresses }: { videos: Video[]; actresses: Actress[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);

  const toggleActive = async (id: string, current: boolean) => {
    await fetch(`/api/admin/videos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !current }),
    });
    router.refresh();
  };

  const [deleteError, setDeleteError] = useState("");

  const deleteVideo = async (id: string, title: string) => {
    if (!confirm(`确定要删除「${title}」及其购买记录吗？此操作不可撤销。`)) return;
    setDeleteError("");
    const res = await fetch(`/api/admin/videos/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) { setDeleteError(data.error || "删除失败"); return; }
    router.refresh();
  };

  const editingVideo = editingId ? videos.find((v) => v.id === editingId) : undefined;

  return (
    <div className="space-y-3">
      <VideoForm actresses={actresses} edit={editingVideo} />

      {deleteError && (
        <p className="text-sm text-red-500 bg-red-900/20 border border-red-800 rounded px-4 py-2">{deleteError}</p>
      )}

      {videos.map((v) =>
        editingId === v.id ? null : (
          <div key={v.id} className="flex items-center gap-4 bg-brand-card border border-gray-800 rounded p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={v.cover || "/placeholder-cover.svg"}
              alt={v.title}
              className="w-16 h-auto object-cover rounded shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium truncate">{v.title}</p>
              <p className="text-xs text-gray-500">
                {v.actress?.name} · {v.points}积分 · {v.duration}
                {v.active ? "" : " · 已隐藏"}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setEditingId(v.id)}
                className="text-xs px-2 py-1 rounded bg-brand-card border border-gray-700 text-gray-400 hover:text-white cursor-pointer inline-flex items-center gap-1"
              >
                <Pencil className="h-3 w-3" /> 编辑
              </button>
              <button onClick={() => toggleActive(v.id, v.active)}
                className="text-xs px-2 py-1 rounded bg-brand-card border border-gray-700 text-gray-400 hover:text-white cursor-pointer">
                {v.active ? "隐藏" : "显示"}
              </button>
              <button onClick={() => deleteVideo(v.id, v.title)}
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
