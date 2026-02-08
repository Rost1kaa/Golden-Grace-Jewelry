import { Role } from "@prisma/client";
import bcrypt from "bcrypt";
import { getServerSession, type AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { db } from "@/lib/db";
import { normalizeEmail } from "@/lib/auth-security";
import { verifyEmailCode } from "@/lib/email-verification";
import { env } from "@/lib/env";
import { linkOrdersToUserByEmail } from "@/lib/orders";
import { resolveRequestLocale } from "@/lib/request-locale";
import { loginSchema } from "@/lib/schemas/auth";

export const authOptions: AuthOptions = {
  secret: env.NEXTAUTH_SECRET || undefined,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        verificationCode: { label: "Verification code", type: "text" },
      },
      async authorize(credentials, req) {
        const rawEmail = typeof credentials?.email === "string" ? credentials.email : "";
        const email = normalizeEmail(rawEmail);
        const acceptLanguageHeader = Array.isArray(req?.headers?.["accept-language"])
          ? req.headers["accept-language"][0] ?? null
          : req?.headers?.["accept-language"] ?? null;
        const locale = resolveRequestLocale(acceptLanguageHeader);

        const verificationCode =
          typeof credentials?.verificationCode === "string"
            ? credentials.verificationCode.trim()
            : "";

        if (verificationCode) {
          const verification = await verifyEmailCode({
            email,
            code: verificationCode,
            locale,
          });

          if (!verification.ok) {
            if (verification.reason === "ALREADY_VERIFIED") {
              throw new Error("EMAIL_ALREADY_VERIFIED");
            }

            throw new Error("INVALID_OR_EXPIRED_VERIFICATION_CODE");
          }

          return {
            id: verification.user.id,
            email: verification.user.email,
            role: verification.user.role,
          };
        }

        const parsed = loginSchema.safeParse({
          email,
          password: typeof credentials?.password === "string" ? credentials.password : "",
        });
        if (!parsed.success) {
          return null;
        }

        const user = await db.user.findUnique({
          where: { email },
        });
        if (!user) {
          return null;
        }

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );
        if (!valid) {
          return null;
        }

        if (!user.isEmailVerified) {
          throw new Error("EMAIL_NOT_VERIFIED");
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (user.id && user.email) {
        await linkOrdersToUserByEmail(user.id, user.email);
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role as Role;
      }

      if (token.email) {
        const dbUser = await db.user.findUnique({
          where: { email: token.email },
          select: {
            id: true,
            role: true,
          },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as Role) ?? Role.USER;
      }
      return session;
    },
  },
};

export function getAuthSession() {
  return getServerSession(authOptions);
}

export async function requireAdminSession() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== Role.ADMIN) {
    return null;
  }
  return session;
}
