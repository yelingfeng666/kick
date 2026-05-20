import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isAdmin = (auth?.user as any)?.role === "admin";
      const protectedPaths = ["/orders", "/recharge"];
      const adminPaths = ["/admin"];

      const onProtected = protectedPaths.some((p) => nextUrl.pathname.startsWith(p));
      const onAdmin = adminPaths.some((p) => nextUrl.pathname.startsWith(p));

      if (onAdmin && !isAdmin) return false;
      if (onProtected && !isLoggedIn) return false;
      return true;
    },
  },
  providers: [
    Credentials({
      credentials: {
        phone: { label: "手机号", type: "text" },
        password: { label: "密码", type: "password" },
      },
      async authorize(credentials) {
        const { phone, password } = credentials as {
          phone: string;
          password: string;
        };
        if (!phone || !password) return null;

        const { db } = await import("./db");

        const user = await db.user.findUnique({ where: { phone } });
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, name: user.phone, role: user.role };
      },
    }),
  ],
});
