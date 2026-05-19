export { auth as middleware } from "@/lib/auth.config";

export const config = {
  matcher: ["/orders/:path*", "/recharge/:path*", "/admin/:path*"],
};
