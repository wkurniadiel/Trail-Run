import "server-only";

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

import { PgAuthAdapter } from "@/infrastructure/auth/pg-adapter";
import { db } from "@/infrastructure/db/pool";
import { serverEnv } from "@/lib/env/server";
import { credentialsSchema } from "@/features/auth/validation";
import { takeRateLimit } from "@/infrastructure/security/rate-limit";
import { verifyPassword } from "@/infrastructure/security/password";

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Email dan password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = credentialsSchema.safeParse(credentials);
      if (!parsed.success) return null;
      if (
        !takeRateLimit(
          `login:${parsed.data.email.toLowerCase()}`,
          10,
          15 * 60_000,
        ).allowed
      )
        return null;
      const result = await db.query<{
        id: string;
        name: string | null;
        email: string;
        image: string | null;
        password_hash: string | null;
        role: "MEMBER" | "COMMUNITY_ADMIN" | "MODERATOR" | "SUPER_ADMIN";
        status: string;
        email_verified: Date | null;
        deleted_at: Date | null;
      }>(
        `SELECT id,name,email,image,password_hash,role,status,email_verified,deleted_at FROM users WHERE lower(email)=lower($1)`,
        [parsed.data.email],
      );
      const user = result.rows[0];
      if (
        !user?.password_hash ||
        user.deleted_at ||
        user.status !== "ACTIVE" ||
        !user.email_verified
      )
        return null;
      if (!(await verifyPassword(user.password_hash, parsed.data.password)))
        return null;
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
      };
    },
  }),
];

if (serverEnv.GOOGLE_CLIENT_ID && serverEnv.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: serverEnv.GOOGLE_CLIENT_ID,
      clientSecret: serverEnv.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: false,
    }),
  );
}

export const authOptions: NextAuthOptions = {
  adapter: PgAuthAdapter(db),
  providers,
  secret: serverEnv.AUTH_SECRET,
  useSecureCookies: process.env.NODE_ENV === "production",
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  pages: { signIn: "/id/login", error: "/id/login" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "MEMBER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  events: {
    async linkAccount({ user }) {
      await db.query(
        `UPDATE users SET status='ACTIVE',email_verified=COALESCE(email_verified,now()),updated_at=now() WHERE id=$1`,
        [user.id],
      );
    },
  },
};
