import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { profileSchema } from "@/lib/schemas/account";
import { getStripe } from "@/lib/stripe";

export async function PATCH(request: Request) {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        code: firstIssue?.message ?? "validationError",
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const updated = await db.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.data.name?.trim() || null,
      phone: parsed.data.phone?.trim() || null,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      stripeCustomerId: true,
    },
  });

  if (updated.stripeCustomerId) {
    try {
      const stripe = getStripe();
      await stripe.customers.update(updated.stripeCustomerId, {
        name: updated.name ?? undefined,
        phone: updated.phone ?? undefined,
      });
    } catch (error) {
      console.error("Failed to sync customer profile", error);
    }
  }

  return NextResponse.json({
    ok: true,
    user: {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      phone: updated.phone,
    },
  });
}
