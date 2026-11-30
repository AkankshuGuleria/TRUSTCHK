import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { connectDB } from "@/lib/db";
import { isDbConfigured } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

// A real bcrypt hash of a random string. Comparing against it when the user
// does not exist keeps response timing constant (prevents user enumeration).
const DUMMY_HASH = "$2a$12$twYAelS7BPUnzk6QX.3Qa.iVyf72PZUb1L77nu6jat0CZxTcV.9WS";

if (process.env.NODE_ENV === "production" && (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET.length < 32)) {
  console.error("[auth] NEXTAUTH_SECRET must be set to a random value of at least 32 characters in production.");
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw, req) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success || !isDbConfigured()) return null;
        const email = parsed.data.email.toLowerCase();

        // Brute-force protection: per account and per IP.
        const ip = String((req?.headers as Record<string, string> | undefined)?.["x-forwarded-for"] ?? "unknown").split(",")[0];
        const byEmail = rateLimit(`login:email:${email}`, 8, 15 * 60_000);
        const byIp = rateLimit(`login:ip:${ip}`, 30, 15 * 60_000);
        if (!byEmail.ok || !byIp.ok) return null;

        await connectDB();
        const { User } = await import("@/models/User");
        const user = await User.findOne({ email }).select("+passwordHash name email role isBanned").lean();
        const valid = await compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !valid || user.isBanned) return null;
        return { id: String(user._id), email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = String(token.role ?? "user");
      }
      return session;
    },
  },
};
