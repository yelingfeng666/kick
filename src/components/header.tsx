"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { SearchBar } from "./search-bar";

export function Header() {
  const { data: session } = useSession();
  const [notifyCount, setNotifyCount] = useState(0);
  const [points, setPoints] = useState<number | null>(null);

  useEffect(() => {
    if (!session) return;
    const refresh = () => {
      fetch("/api/points")
        .then((r) => { if (!r.ok) throw new Error("unauth"); return r.json(); })
        .then((d) => setPoints(d.points))
        .catch(() => {});
      fetch("/api/notifications")
        .then((r) => { if (!r.ok) throw new Error("unauth"); return r.json(); })
        .then((d) => setNotifyCount(d.count || 0))
        .catch(() => {});
    };
    refresh();
    const t = setInterval(refresh, 30000);
    return () => clearInterval(t);
  }, [session]);

  return (
    <header className="bg-brand-darker border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-brand-gold font-bold text-lg shrink-0">
          视频中心
        </Link>

        <div className="hidden md:block w-80 mx-4">
          <SearchBar />
        </div>

        <nav className="flex items-center gap-4 text-sm shrink-0">
          {session ? (
            <>
              <span className="text-gray-400">
                积分: <span className="text-brand-gold">{points ?? (session.user as any).points ?? 0}</span>
              </span>
              <Link href="/recharge" className="text-brand-red hover:text-red-400">
                充值
              </Link>
              <Link href="/orders" className="text-gray-300 hover:text-white relative">
                购买记录
                {notifyCount > 0 && (
                  <span className="absolute -top-1.5 -right-3 bg-brand-red text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {notifyCount}
                  </span>
                )}
              </Link>
              <button onClick={() => signOut()} className="text-gray-500 hover:text-white cursor-pointer">
                退出
              </button>
            </>
          ) : (
            <Link href="/login" className="text-brand-gold hover:text-yellow-400">
              登录
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
