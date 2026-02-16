import { NextResponse } from "next/server";

import { normalizeEmail } from "@/lib/auth-security";
import { validateCsrfRequest } from "@/lib/csrf";
import { verifyEmailCode } from "@/lib/email-verification";
import { checkRateLimit } from "@/lib/rateLimit";
import { resolveRequestLocale } from "@/lib/request-locale";
import { verifyEmailCodeSchema } from "@/lib/schemas/auth";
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
      scope: "auth-verify-email",
      email: typeof body?.email === "string" ? normalizeEmail(body.email) : null,
    });

    if (!limitResult.success) {
      return createRateLimitResponse(request, limitResult.retryAfterSec);
    }

    const parsed = verifyEmailCodeSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: "INVALID_PAYLOAD",
          code: firstIssue?.message ?? "invalidVerificationCode",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const locale = resolveRequestLocale(request.headers.get("accept-language"));
    const verificationResult = await verifyEmailCode({
      email: normalizeEmail(parsed.data.email),
      code: parsed.data.code,
      locale,
    });

    if (!verificationResult.ok) {
      if (verificationResult.reason === "ALREADY_VERIFIED") {
        return NextResponse.json({
          ok: true,
          code: "emailAlreadyVerified",
        });
      }

      return NextResponse.json(
        {
          error: "INVALID_OR_EXPIRED_VERIFICATION_CODE",
          code: "invalidOrExpiredVerificationCode",
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      ok: true,
      code: "emailVerifiedSuccessLogin",
    });
  } catch (error) {
    console.error("Verify email error", error);
    return NextResponse.json(
      {
        error: "VERIFY_EMAIL_FAILED",
        code: "invalidOrExpiredVerificationCode",
      },
      { status: 500 },
    );
  }
}
