import { NextResponse } from "next/server";

import { normalizeEmail } from "@/lib/auth-security";
import { validateCsrfRequest } from "@/lib/csrf";
import { db } from "@/lib/db";
import { sendVerificationCode } from "@/lib/email-verification";
import { checkRateLimit } from "@/lib/rateLimit";
import { resolveRequestLocale } from "@/lib/request-locale";
import { resendVerificationCodeSchema } from "@/lib/schemas/auth";
import { createInvalidRequestResponse, createRateLimitResponse } from "@/lib/security-responses";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!validateCsrfRequest(request)) {
      return createInvalidRequestResponse(request);
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const limitResult = await checkRateLimit({
      request,
      scope: "auth-resend-verification",
      email: typeof body?.email === "string" ? normalizeEmail(body.email) : null,
    });

    if (!limitResult.success) {
      return createRateLimitResponse(request, limitResult.retryAfterSec);
    }

    const parsed = resendVerificationCodeSchema.safeParse(body);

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
    const locale = resolveRequestLocale(request.headers.get("accept-language"));

    const user = await db.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        isEmailVerified: true,
      },
    });

    if (!user || user.isEmailVerified) {
      return NextResponse.json({ ok: true });
    }

    const result = await sendVerificationCode({
      userId: user.id,
      email: user.email,
      locale,
      enforceCooldown: true,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          error: "VERIFICATION_CODE_COOLDOWN",
          code: "verificationCodeCooldown",
          retryAfterSec: result.retryAfterSec,
        },
        { status: 429 },
      );
    }

    return NextResponse.json({
      ok: true,
      cooldownSec: 30,
    });
  } catch (error) {
    console.error("Verification resend error", error);
    if (
      error instanceof Error &&
      (error.message === "MAIL_SEND_FAILED" || error.message === "MAIL_NOT_CONFIGURED")
    ) {
      return NextResponse.json(
        { error: "VERIFY_EMAIL_RESEND_FAILED", code: "verificationCodeSendFailed" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "VERIFY_EMAIL_RESEND_FAILED", code: "verificationCodeSendFailed" },
      { status: 500 },
    );
  }
}
