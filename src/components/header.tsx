"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { SearchBar } from "./search-bar";

export function Header() {
  const { data: session } = useSession();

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
                积分: <span className="text-brand-gold">{(session.user as any).points ?? 0}</span>
              </span>
              <Link href="/recharge" className="text-brand-red hover:text-red-400">
                充值
              </Link>
              <Link href="/orders" className="text-gray-300 hover:text-white">
                购买记录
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
