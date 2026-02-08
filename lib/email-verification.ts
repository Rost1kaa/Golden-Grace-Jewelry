import { db } from "@/lib/db";
import { type EmailLocale } from "@/lib/emailTemplates";
import { env } from "@/lib/env";
import { sendVerificationEmail, sendWelcomeEmail } from "@/lib/mailer";
import { generateVerificationCode, hashSecretValue, normalizeEmail } from "@/lib/auth-security";

const VERIFICATION_EXPIRES_MINUTES = 10;
export const VERIFICATION_COOLDOWN_SECONDS = 30;

type SendVerificationCodeParams = {
  userId: string;
  email: string;
  locale: EmailLocale;
  enforceCooldown?: boolean;
};

type SendVerificationCodeResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      retryAfterSec: number;
    };

export async function sendVerificationCode({
  userId,
  email,
  locale,
  enforceCooldown = true,
}: SendVerificationCodeParams): Promise<SendVerificationCodeResult> {
  const now = new Date();

  if (enforceCooldown) {
    const latestCode = await db.emailVerificationCode.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    if (latestCode) {
      const elapsed = Math.floor((now.getTime() - latestCode.createdAt.getTime()) / 1000);
      if (elapsed < VERIFICATION_COOLDOWN_SECONDS) {
        return {
          ok: false,
          retryAfterSec: VERIFICATION_COOLDOWN_SECONDS - elapsed,
        };
      }
    }
  }

  const rawCode = generateVerificationCode();
  const codeHash = hashSecretValue(rawCode);
  const expiresAt = new Date(now.getTime() + VERIFICATION_EXPIRES_MINUTES * 60 * 1000);

  const createdCode = await db.$transaction(async (tx) => {
    await tx.emailVerificationCode.deleteMany({
      where: {
        userId,
        usedAt: null,
      },
    });

    return tx.emailVerificationCode.create({
      data: {
        userId,
        codeHash,
        expiresAt,
      },
      select: {
        id: true,
      },
    });
  });

  try {
    await sendVerificationEmail(email, rawCode, locale);
  } catch (error) {
    await db.emailVerificationCode.deleteMany({
      where: {
        id: createdCode.id,
      },
    });
    throw error;
  }

  return { ok: true };
}

type VerifyCodeResult =
  | {
      ok: true;
      user: {
        id: string;
        email: string;
        role: "ADMIN" | "USER";
      };
    }
  | {
      ok: false;
      reason:
        | "USER_NOT_FOUND"
        | "ALREADY_VERIFIED"
        | "INVALID_OR_EXPIRED_CODE";
    };

export async function verifyEmailCode(input: {
  email: string;
  code: string;
  locale?: EmailLocale;
}): Promise<VerifyCodeResult> {
  const email = normalizeEmail(input.email);
  const user = await db.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      role: true,
      isEmailVerified: true,
    },
  });

  if (!user) {
    return { ok: false, reason: "USER_NOT_FOUND" };
  }

  if (user.isEmailVerified) {
    return { ok: false, reason: "ALREADY_VERIFIED" };
  }

  const now = new Date();
  const codeHash = hashSecretValue(input.code);

  const codeRecord = await db.emailVerificationCode.findFirst({
    where: {
      userId: user.id,
      codeHash,
      usedAt: null,
      expiresAt: {
        gt: now,
      },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });

  if (!codeRecord) {
    return { ok: false, reason: "INVALID_OR_EXPIRED_CODE" };
  }

  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerifiedAt: now,
      },
    }),
    db.emailVerificationCode.update({
      where: { id: codeRecord.id },
      data: {
        usedAt: now,
      },
    }),
    db.emailVerificationCode.deleteMany({
      where: {
        userId: user.id,
        id: {
          not: codeRecord.id,
        },
      },
    }),
  ]);

  const baseUrl = env.NEXT_PUBLIC_SITE_URL.trim();
  const accountUrl = `${(baseUrl || "http://localhost:3000").replace(/\/$/, "")}/account`;

  try {
    await sendWelcomeEmail(user.email, accountUrl, input.locale ?? "en");
  } catch (error) {
    console.error("Welcome email send failed", error);
  }

  return {
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  };
}
