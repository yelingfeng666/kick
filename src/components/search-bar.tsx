"use client";

import { useRouter } from "next/navigation";
import { useState, FormEvent } from "react";
import { Search } from "lucide-react";

export function SearchBar() {
  const [q, setQ] = useState("");
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="搜索女主角、标签..."
        className="w-full h-8 pl-8 pr-3 bg-brand-card border border-gray-700 rounded text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-brand-gold"
      />
      <Search className="absolute left-2 top-1.5 h-4 w-4 text-gray-500" />
    </form>
  );
}
