"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";

interface Actress {
  id: string;
  name: string;
}

interface VideoData {
  id?: string;
  title?: string;
  cover?: string;
  points?: number;
  duration?: string;
  tags?: string;
  panUrl?: string;
  panCode?: string;
  actressId?: string;
  sortOrder?: number;
}

export function VideoForm({ actresses, edit }: { actresses: Actress[]; edit?: VideoData }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [coverUrl, setCoverUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = !!edit?.id;

  useEffect(() => {
    if (edit?.cover) setCoverUrl(edit.cover);
  }, [edit]);

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setCoverUrl(data.url);
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const body: Record<string, unknown> = {
      title: form.get("title"),
      cover: coverUrl || (form.get("cover") as string) || "",
      points: parseInt(form.get("points") as string) || 0,
      duration: form.get("duration") || "",
      tags: form.get("tags") || "[]",
      panUrl: form.get("panUrl") || "",
      panCode: form.get("panCode") || "",
      actressId: form.get("actressId"),
      sortOrder: parseInt(form.get("sortOrder") as string) || 0,
    };

    const url = isEdit ? `/api/admin/videos/${edit.id}` : "/api/admin/videos";
    const method = isEdit ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);
    setShow(false);
    setCoverUrl("");
    router.refresh();
  };

  if (!show && !isEdit) {
    return (
      <button
        onClick={() => setShow(true)}
        className="bg-brand-gold text-black px-4 py-2 rounded text-sm font-medium cursor-pointer hover:bg-yellow-600"
      >
        新增视频
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-brand-card border border-brand-gold/30 rounded p-4 space-y-3">
      <p className="text-sm text-brand-gold font-medium">{isEdit ? "编辑视频" : "新增视频"}</p>
      <div className="grid grid-cols-2 gap-3">
        <input name="title" placeholder="标题 *" required defaultValue={edit?.title} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
        <select name="actressId" required defaultValue={edit?.actressId} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white focus:outline-none focus:border-brand-gold">
          <option value="">选择女优</option>
          {actresses.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <input name="points" type="number" placeholder="积分 *" required defaultValue={edit?.points ?? 30} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
        <input name="duration" placeholder="时长" defaultValue={edit?.duration} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
        <input name="sortOrder" type="number" placeholder="排序" defaultValue={edit?.sortOrder ?? 0} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex gap-2">
          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={() => { const f = fileRef.current?.files?.[0]; if (f) handleUpload(); }} />
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
            className="flex items-center gap-1 text-xs bg-brand-dark border border-gray-700 rounded px-3 py-2 text-gray-400 hover:text-white cursor-pointer disabled:opacity-50">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "上传中..." : coverUrl ? "已上传封面" : "上传封面"}
          </button>
          <input name="cover" placeholder="或填写封面URL" defaultValue={coverUrl || edit?.cover || ""} className="flex-1 bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-brand-gold" />
        </div>
        {coverUrl && (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverUrl} alt="" className="h-10 w-auto rounded object-cover" />
            <span className="text-xs text-brand-gold truncate">{coverUrl}</span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input name="panUrl" placeholder="网盘链接" defaultValue={edit?.panUrl} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
        <input name="panCode" placeholder="提取码" defaultValue={edit?.panCode} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
      </div>
      <input name="tags" placeholder={'标签 JSON (如 ["推荐","热门"])'} defaultValue={edit?.tags || "[]"} className="w-full bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="bg-brand-red text-white px-4 py-2 rounded text-sm font-medium cursor-pointer hover:bg-red-700 disabled:bg-gray-700">
          {loading ? "保存中..." : isEdit ? "保存" : "创建"}
        </button>
        <button type="button" onClick={() => { setShow(false); setCoverUrl(""); router.refresh(); }} className="text-gray-400 hover:text-white px-4 py-2 text-sm cursor-pointer">
          取消
        </button>
      </div>
    </form>
  );
}
