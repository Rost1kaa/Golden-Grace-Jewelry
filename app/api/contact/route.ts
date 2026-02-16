import { NextResponse } from "next/server";

import { validateCsrfRequest } from "@/lib/csrf";
import { checkRateLimit } from "@/lib/rateLimit";
import { sendContactEmail } from "@/lib/mailer";
import { contactSchema } from "@/lib/schemas/contact";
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
      scope: "contact",
      email: typeof body?.email === "string" ? body.email.trim().toLowerCase() : null,
    });

    if (!limitResult.success) {
      return createRateLimitResponse(request, limitResult.retryAfterSec);
    }

    const parsed = contactSchema.safeParse(body);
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

    await sendContactEmail(parsed.data);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact request failed", error);
    return NextResponse.json(
      { error: "CONTACT_FAILED", code: "contactSendFailed" },
      { status: 500 },
    );
  }
}
