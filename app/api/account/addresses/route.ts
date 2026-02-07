import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { addressSchema } from "@/lib/schemas/account";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const addresses = await db.address.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ addresses });
}

export async function POST(request: Request) {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const parsed = addressSchema.safeParse(body);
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

  const existingCount = await db.address.count({
    where: {
      userId: session.user.id,
    },
  });

  const shouldBeDefault = parsed.data.isDefault || existingCount === 0;

  const address = await db.$transaction(async (tx) => {
    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: {
          userId: session.user.id,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    return tx.address.create({
      data: {
        userId: session.user.id,
        country: parsed.data.country.trim(),
        city: parsed.data.city.trim(),
        postalCode: parsed.data.postalCode?.trim() || null,
        addressLine1: parsed.data.addressLine1.trim(),
        addressLine2: parsed.data.addressLine2?.trim() || null,
        isDefault: shouldBeDefault,
      },
    });
  });

  return NextResponse.json({ ok: true, address }, { status: 201 });
}
