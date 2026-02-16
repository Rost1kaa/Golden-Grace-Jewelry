import bcrypt from "bcrypt";
import { NextResponse } from "next/server";

import { hashSecretValue } from "@/lib/auth-security";
import { validateCsrfRequest } from "@/lib/csrf";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rateLimit";
import { resetPasswordSchema } from "@/lib/schemas/auth";
import { createInvalidRequestResponse, createRateLimitResponse } from "@/lib/security-responses";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (!validateCsrfRequest(request)) {
      return createInvalidRequestResponse(request);
    }

    const limitResult = await checkRateLimit({
      request,
      scope: "auth-reset-password",
    });

    if (!limitResult.success) {
      return createRateLimitResponse(request, limitResult.retryAfterSec);
    }

    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const parsed = resetPasswordSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: "INVALID_PAYLOAD",
          code: firstIssue?.message ?? "invalidOrExpiredResetToken",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const tokenHash = hashSecretValue(parsed.data.token);
    const now = new Date();

    const resetToken = await db.passwordResetToken.findFirst({
      where: {
        tokenHash,
        expiresAt: {
          gt: now,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!resetToken) {
      return NextResponse.json(
        { error: "INVALID_OR_EXPIRED_RESET_TOKEN", code: "invalidOrExpiredResetToken" },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);

    await db.$transaction([
      db.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      db.passwordResetToken.deleteMany({
        where: { userId: resetToken.userId },
      }),
    ]);

    return NextResponse.json({
      ok: true,
      code: "resetPasswordSuccess",
    });
  } catch (error) {
    console.error("Reset password error", error);
    return NextResponse.json(
      { error: "RESET_PASSWORD_FAILED", code: "resetPasswordFailed" },
      { status: 500 },
    );
  }
}
