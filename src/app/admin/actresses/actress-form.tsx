"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";

interface ActressData {
  id?: string;
  name?: string;
  avatar?: string;
  bio?: string;
  sortOrder?: number;
}

export function ActressForm({ edit }: { edit?: ActressData }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const isEdit = !!edit?.id;

  useEffect(() => {
    if (edit?.avatar) setAvatarUrl(edit.avatar);
  }, [edit]);

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setAvatarUrl(data.url);
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get("name"),
      avatar: avatarUrl || (form.get("avatar") as string) || "",
      bio: form.get("bio") || "",
      sortOrder: parseInt(form.get("sortOrder") as string) || 0,
    };

    const url = isEdit
      ? `/api/admin/actresses/${edit.id}`
      : "/api/admin/actresses";
    const method = isEdit ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);
    setShow(false);
    setAvatarUrl("");
    router.refresh();
  };

  if (!show && !isEdit) {
    return (
      <button
        onClick={() => setShow(true)}
        className="bg-brand-gold text-black px-4 py-2 rounded text-sm font-medium cursor-pointer hover:bg-yellow-600"
      >
        新增女优
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-brand-card border border-brand-gold/30 rounded p-4 space-y-3">
      <p className="text-sm text-brand-gold font-medium">{isEdit ? "编辑女优" : "新增女优"}</p>
      <div className="grid grid-cols-2 gap-3">
        <input name="name" placeholder="姓名 *" required defaultValue={edit?.name} className="bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
        <div className="flex flex-col gap-1">
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={() => { const f = fileRef.current?.files?.[0]; if (f) handleUpload(); }} />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
              className="flex-1 flex items-center justify-center gap-1 text-xs bg-brand-dark border border-gray-700 rounded px-3 py-2 text-gray-400 hover:text-white cursor-pointer disabled:opacity-50">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "上传中..." : avatarUrl ? "已上传" : "上传头像"}
            </button>
          </div>
          {avatarUrl && (
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
              <span className="text-xs text-brand-gold truncate">{avatarUrl}</span>
            </div>
          )}
        </div>
      </div>
      <input name="avatar" placeholder="或直接填写头像URL" defaultValue={avatarUrl || edit?.avatar || ""} className="w-full bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 text-sm focus:outline-none focus:border-brand-gold" />
      <input name="bio" placeholder="简介" defaultValue={edit?.bio} className="w-full bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
      <div className="flex gap-3">
        <input name="sortOrder" type="number" placeholder="排序" defaultValue={edit?.sortOrder ?? 0} className="w-48 bg-brand-dark border border-gray-700 rounded px-3 py-2 text-white placeholder:text-gray-500 focus:outline-none focus:border-brand-gold" />
        <button type="submit" disabled={loading} className="bg-brand-red text-white px-4 py-2 rounded text-sm font-medium cursor-pointer hover:bg-red-700 disabled:bg-gray-700">
          {loading ? "保存中..." : isEdit ? "保存" : "创建"}
        </button>
        <button type="button" onClick={() => { setShow(false); setAvatarUrl(""); router.refresh(); }} className="text-gray-400 hover:text-white px-4 py-2 text-sm cursor-pointer">
          取消
        </button>
      </div>
    </form>
  );
}
