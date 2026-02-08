import { NextResponse } from "next/server";

import { generatePasswordResetToken, hashSecretValue, normalizeEmail } from "@/lib/auth-security";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { resolveRequestLocale } from "@/lib/request-locale";
import { forgotPasswordSchema } from "@/lib/schemas/auth";

function getSiteUrl() {
  const configured = env.NEXT_PUBLIC_SITE_URL.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:3000";
  }

  throw new Error("NEXT_PUBLIC_SITE_URL_MISSING");
}

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const parsed = forgotPasswordSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: "INVALID_PAYLOAD",
          code: firstIssue?.message ?? "invalidEmail",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const user = await db.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (user) {
      const rawToken = generatePasswordResetToken();
      const tokenHash = hashSecretValue(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await db.$transaction([
        db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
        db.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        }),
      ]);

      const locale = resolveRequestLocale(request.headers.get("accept-language"));
      const resetUrl = `${getSiteUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
      await sendPasswordResetEmail(user.email, resetUrl, locale);
    }

    return NextResponse.json({
      ok: true,
      code: "forgotPasswordEmailSent",
    });
  } catch (error) {
    console.error("Forgot password error", error);
    if (error instanceof Error && error.message === "NEXT_PUBLIC_SITE_URL_MISSING") {
      return NextResponse.json(
        { error: "FORGOT_PASSWORD_FAILED", code: "forgotPasswordRequestFailed" },
        { status: 500 },
      );
    }

    if (error instanceof Error && error.message === "MAIL_NOT_CONFIGURED") {
      return NextResponse.json(
        { error: "FORGOT_PASSWORD_FAILED", code: "forgotPasswordRequestFailed" },
        { status: 500 },
      );
    }

    if (error instanceof Error && error.message === "MAIL_SEND_FAILED") {
      return NextResponse.json(
        { error: "FORGOT_PASSWORD_FAILED", code: "forgotPasswordRequestFailed" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "FORGOT_PASSWORD_FAILED", code: "forgotPasswordRequestFailed" },
      { status: 500 },
    );
  }
}
