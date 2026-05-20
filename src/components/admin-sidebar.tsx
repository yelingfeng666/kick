"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Video,
  ShoppingCart,
  User,
  Menu,
  X,
  PanelLeft,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";

const navItems = [
  { href: "/admin", label: "概览", icon: LayoutDashboard },
  { href: "/admin/actresses", label: "女优管理", icon: Users },
  { href: "/admin/videos", label: "视频管理", icon: Video },
  { href: "/admin/orders", label: "订单管理", icon: ShoppingCart },
  { href: "/admin/users", label: "用户管理", icon: User },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-3 left-3 z-50 lg:hidden bg-brand-card border border-gray-700 p-2 rounded cursor-pointer"
      >
        {open ? <X className="h-5 w-5 text-gray-300" /> : <Menu className="h-5 w-5 text-gray-300" />}
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-full w-56 bg-brand-darker border-r border-gray-800 flex flex-col transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-14 flex items-center px-4 border-b border-gray-800">
          <Link href="/admin" className="text-brand-gold font-bold text-lg" onClick={() => setOpen(false)}>
            <PanelLeft className="h-5 w-5 inline mr-2" />
            后台管理
          </Link>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                  active
                    ? "bg-brand-red/20 text-brand-red"
                    : "text-gray-400 hover:text-white hover:bg-brand-card"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800 flex items-center justify-between">
          <Link href="/" className="text-xs text-gray-500 hover:text-brand-gold">
            返回前台
          </Link>
          <button
            onClick={() => signOut()}
            className="text-xs text-gray-500 hover:text-white cursor-pointer"
          >
            退出
          </button>
        </div>
      </aside>
    </>
  );
}
