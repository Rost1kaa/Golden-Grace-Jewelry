import { NextResponse } from "next/server";

import { sendContactEmail } from "@/lib/mailer";
import { contactSchema } from "@/lib/schemas/contact";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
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
