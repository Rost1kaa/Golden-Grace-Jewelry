import { NextResponse } from "next/server";

import { generatePasswordResetToken, hashSecretValue, normalizeEmail } from "@/lib/auth-security";
import { validateCsrfRequest } from "@/lib/csrf";
import { db } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { checkRateLimit } from "@/lib/rateLimit";
import { resolveRequestLocale } from "@/lib/request-locale";
import { forgotPasswordSchema } from "@/lib/schemas/auth";
import { createInvalidRequestResponse, createRateLimitResponse } from "@/lib/security-responses";
import { getPublicSiteUrl } from "@/lib/site-url";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!validateCsrfRequest(request)) {
      return createInvalidRequestResponse(request);
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const limitResult = await checkRateLimit({
      request,
      scope: "auth-forgot-password",
      email: typeof body?.email === "string" ? normalizeEmail(body.email) : null,
    });

    if (!limitResult.success) {
      return createRateLimitResponse(request, limitResult.retryAfterSec);
    }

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
      const resetUrl = `${getPublicSiteUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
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
