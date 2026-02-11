import { Prisma, Role } from "@prisma/client";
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

const DEFAULT_LOGIN_MAX_ATTEMPTS = 5;
const DEFAULT_LOGIN_LOCKOUT_BASE_SECONDS = 30;
const DEFAULT_LOGIN_LOCKOUT_MAX_SECONDS = 900;

function parsePositiveInteger(rawValue: string, fallback: number) {
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
}

const LOGIN_MAX_ATTEMPTS = parsePositiveInteger(
  env.AUTH_LOGIN_MAX_ATTEMPTS,
  DEFAULT_LOGIN_MAX_ATTEMPTS,
);
const LOGIN_LOCKOUT_BASE_SECONDS = parsePositiveInteger(
  env.AUTH_LOGIN_LOCKOUT_BASE_SECONDS,
  DEFAULT_LOGIN_LOCKOUT_BASE_SECONDS,
);
const LOGIN_LOCKOUT_MAX_SECONDS = parsePositiveInteger(
  env.AUTH_LOGIN_LOCKOUT_MAX_SECONDS,
  DEFAULT_LOGIN_LOCKOUT_MAX_SECONDS,
);

function resolveLockoutDurationSeconds(lockoutLevel: number) {
  const normalizedLevel = Math.max(lockoutLevel, 1);
  const durationSeconds =
    LOGIN_LOCKOUT_BASE_SECONDS * 2 ** (normalizedLevel - 1);
  return Math.min(durationSeconds, LOGIN_LOCKOUT_MAX_SECONDS);
}

function getRemainingLockoutSeconds(lockoutUntil: Date | null, now: Date) {
  if (!lockoutUntil) {
    return 0;
  }
  return Math.max(0, Math.ceil((lockoutUntil.getTime() - now.getTime()) / 1000));
}

function getLockoutErrorCode(seconds: number) {
  return `LOGIN_LOCKED_${Math.max(1, Math.ceil(seconds))}`;
}

type LoginUserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  isEmailVerified: boolean;
  failedLoginAttempts: number;
  loginLockoutUntil: Date | null;
  loginLockoutLevel: number;
  hasLockoutFields: boolean;
};

function isMissingColumnError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2022"
  );
}

async function findUserForLogin(email: string): Promise<LoginUserRecord | null> {
  try {
    const user = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
        isEmailVerified: true,
        failedLoginAttempts: true,
        loginLockoutUntil: true,
        loginLockoutLevel: true,
      },
    });

    if (!user) {
      return null;
    }

    return {
      ...user,
      hasLockoutFields: true,
    };
  } catch (error) {
    if (!isMissingColumnError(error)) {
      throw error;
    }

    // Backward-compatibility for databases that are missing lockout columns.
    const fallbackUser = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
        isEmailVerified: true,
      },
    });

    if (!fallbackUser) {
      return null;
    }

    return {
      ...fallbackUser,
      failedLoginAttempts: 0,
      loginLockoutUntil: null,
      loginLockoutLevel: 0,
      hasLockoutFields: false,
    };
  }
}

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

        const user = await findUserForLogin(email);
        if (!user) {
          return null;
        }

        const now = new Date();

        if (user.hasLockoutFields) {
          const remainingLockoutSeconds = getRemainingLockoutSeconds(
            user.loginLockoutUntil,
            now,
          );
          if (remainingLockoutSeconds > 0) {
            throw new Error(getLockoutErrorCode(remainingLockoutSeconds));
          }
        }

        const valid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );
        if (!valid) {
          if (!user.hasLockoutFields) {
            return null;
          }

          const nextFailedAttempts = user.failedLoginAttempts + 1;

          if (nextFailedAttempts >= LOGIN_MAX_ATTEMPTS) {
            const nextLockoutLevel = user.loginLockoutLevel + 1;
            const lockoutSeconds = resolveLockoutDurationSeconds(nextLockoutLevel);
            const lockoutUntil = new Date(now.getTime() + lockoutSeconds * 1000);

            await db.user.update({
              where: { id: user.id },
              data: {
                failedLoginAttempts: 0,
                loginLockoutUntil: lockoutUntil,
                loginLockoutLevel: nextLockoutLevel,
              },
            });

            throw new Error(getLockoutErrorCode(lockoutSeconds));
          }

          await db.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: nextFailedAttempts,
            },
          });

          return null;
        }

        if (
          user.hasLockoutFields &&
          (
            user.failedLoginAttempts > 0 ||
            user.loginLockoutUntil !== null ||
            user.loginLockoutLevel > 0
          )
        ) {
          await db.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: 0,
              loginLockoutUntil: null,
              loginLockoutLevel: 0,
            },
          });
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
        try {
          await linkOrdersToUserByEmail(user.id, user.email);
        } catch (error) {
          // Do not block login if linking guest orders fails.
          console.error("Failed to link guest orders on sign in", error);
        }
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
