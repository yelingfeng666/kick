export { auth as proxy } from "@/lib/auth.config";

export const config = {
  matcher: ["/orders/:path*", "/recharge/:path*", "/admin/:path*"],
};
