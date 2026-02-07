import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { addressSchema } from "@/lib/schemas/account";

type Props = {
  params: {
    id: string;
  };
};

export async function PATCH(request: Request, { params }: Props) {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const current = await db.address.findFirst({
    where: {
      id: params.id,
      userId: session.user.id,
    },
  });

  if (!current) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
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

  const requestedDefault = parsed.data.isDefault;
  const isDefault = requestedDefault ? true : current.isDefault;

  const updated = await db.$transaction(async (tx) => {
    if (requestedDefault) {
      await tx.address.updateMany({
        where: {
          userId: session.user.id,
          isDefault: true,
          id: { not: params.id },
        },
        data: {
          isDefault: false,
        },
      });
    }

    return tx.address.update({
      where: { id: params.id },
      data: {
        country: parsed.data.country.trim(),
        city: parsed.data.city.trim(),
        postalCode: parsed.data.postalCode?.trim() || null,
        addressLine1: parsed.data.addressLine1.trim(),
        addressLine2: parsed.data.addressLine2?.trim() || null,
        isDefault,
      },
    });
  });

  return NextResponse.json({ ok: true, address: updated });
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const current = await db.address.findFirst({
    where: {
      id: params.id,
      userId: session.user.id,
    },
  });

  if (!current) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  await db.$transaction(async (tx) => {
    await tx.address.delete({
      where: { id: params.id },
    });

    if (!current.isDefault) {
      return;
    }

    const fallback = await tx.address.findFirst({
      where: {
        userId: session.user.id,
      },
      orderBy: { createdAt: "asc" },
    });

    if (!fallback) {
      return;
    }

    await tx.address.update({
      where: { id: fallback.id },
      data: { isDefault: true },
    });
  });

  return NextResponse.json({ ok: true });
}
