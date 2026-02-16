import bcrypt from "bcrypt";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { normalizeEmail } from "@/lib/auth-security";
import { validateCsrfRequest } from "@/lib/csrf";
import { db } from "@/lib/db";
import { sendVerificationCode } from "@/lib/email-verification";
import { checkRateLimit } from "@/lib/rateLimit";
import { resolveRequestLocale } from "@/lib/request-locale";
import { registerSchema } from "@/lib/schemas/auth";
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
      scope: "auth-register",
      email: typeof body?.email === "string" ? normalizeEmail(body.email) : null,
    });

    if (!limitResult.success) {
      return createRateLimitResponse(request, limitResult.retryAfterSec);
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: "INVALID_PAYLOAD",
          code: firstIssue?.message ?? "INVALID_PAYLOAD",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const locale = resolveRequestLocale(request.headers.get("accept-language"));
    const existingUser = await db.user.findUnique({
      where: { email },
      select: { id: true, isEmailVerified: true },
    });

    if (existingUser) {
      if (!existingUser.isEmailVerified) {
        const resendResult = await sendVerificationCode({
          userId: existingUser.id,
          email,
          locale,
          enforceCooldown: true,
        });

        return NextResponse.json({
          ok: true,
          requiresVerification: true,
          email,
          retryAfterSec: resendResult.ok ? 0 : resendResult.retryAfterSec,
        });
      }

      return NextResponse.json(
        { error: "USER_EXISTS", code: "userAlreadyExists" },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await db.user.create({
      data: {
        email,
        passwordHash,
        role: Role.USER,
        isEmailVerified: false,
      },
      select: {
        id: true,
        email: true,
      },
    });

    await sendVerificationCode({
      userId: user.id,
      email: user.email,
      locale,
      enforceCooldown: false,
    });

    return NextResponse.json({
      ok: true,
      requiresVerification: true,
      email: user.email,
    });
  } catch (error) {
    console.error("Register error", error);
    if (
      error instanceof Error &&
      (error.message === "MAIL_SEND_FAILED" || error.message === "MAIL_NOT_CONFIGURED")
    ) {
      return NextResponse.json(
        { error: "VERIFICATION_EMAIL_FAILED", code: "verificationCodeSendFailed" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { error: "REGISTER_FAILED", code: "registerFailed" },
      { status: 500 },
    );
  }
}
