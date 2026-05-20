"use client";

import { SessionProvider } from "next-auth/react";
import { Header } from "./header";
import { Footer } from "./footer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </SessionProvider>
  );
}
