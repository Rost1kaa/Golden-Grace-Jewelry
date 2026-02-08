import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { productInputSchema } from "@/lib/validators";

function normalizeProductBody(body: Record<string, unknown>) {
  return {
    slug: String(body.slug ?? "").trim().toLowerCase(),
    nameKa: String(body.nameKa ?? "").trim(),
    nameEn: String(body.nameEn ?? "").trim(),
    descriptionKa: String(body.descriptionKa ?? "").trim(),
    descriptionEn: String(body.descriptionEn ?? "").trim(),
    basePriceCents: Number(body.basePriceCents),
    salePriceCents:
      body.salePriceCents === null || body.salePriceCents === "" || body.salePriceCents === undefined
        ? null
        : Number(body.salePriceCents),
    saleStartsAt: body.saleStartsAt ? new Date(String(body.saleStartsAt)) : null,
    saleEndsAt: body.saleEndsAt ? new Date(String(body.saleEndsAt)) : null,
    currency: String(body.currency ?? "GEL").toUpperCase(),
    categoryId: String(body.categoryId ?? ""),
    tags: Array.isArray(body.tags) ? body.tags.map(String) : [],
    stock: Number(body.stock),
    images: Array.isArray(body.images) ? body.images.map(String) : [],
    isActive: Boolean(body.isActive),
    isArchived: Boolean(body.isArchived),
  };
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(normalizeProductBody(body));
  if (!parsed.success) {
    return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.flatten() }, { status: 400 });
  }

  const product = await db.product.update({
    where: { id: context.params.id },
    data: parsed.data,
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath(`/products/${product.slug}`);

  return NextResponse.json({ product });
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } },
) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const product = await db.product.delete({
    where: { id: context.params.id },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath(`/products/${product.slug}`);

  return NextResponse.json({ ok: true });
}
