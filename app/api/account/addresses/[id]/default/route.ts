import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";

type Props = {
  params: {
    id: string;
  };
};

export async function POST(_request: Request, { params }: Props) {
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

  const address = await db.$transaction(async (tx) => {
    await tx.address.updateMany({
      where: {
        userId: session.user.id,
        isDefault: true,
      },
      data: {
        isDefault: false,
      },
    });

    return tx.address.update({
      where: { id: params.id },
      data: {
        isDefault: true,
      },
    });
  });

  return NextResponse.json({ ok: true, address });
}
