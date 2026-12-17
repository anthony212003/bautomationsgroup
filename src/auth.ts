import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getBaserowRows } from "@/lib/baserow";

export interface BaserowUser {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  company: string;
  role: "ADMIN" | "CLIENT";
  plan_slug: string;
  billing_cycle: string;
  account_status: string;
  wallet_balance: number;
  preferred_payment: string;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || "").trim().toLowerCase();
        const password = String(credentials?.password || "");
        if (!email || !password) return null;

        const users = await getBaserowRows<BaserowUser>(process.env.BASEROW_TABLE_USERS);
        const user = users.find((u) => u.email?.toLowerCase() === email);
        if (!user || !user.password_hash) return null;

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return null;

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          role: user.role || "CLIENT",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || "CLIENT";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id = String(token.id || "");
        (session.user as { id?: string; role?: string }).role = String(token.role || "CLIENT");
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
});
