"use server";

import { OrderStatus, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { categoryInputSchema, orderUpdateSchema, settingsInputSchema, userRoleSchema } from "@/lib/validators";

async function ensureAdmin() {
  const session = await requireAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
}

export async function toggleProductActiveAction(formData: FormData) {
  await ensureAdmin();
  const productId = String(formData.get("productId") ?? "");
  const isActive = String(formData.get("isActive") ?? "") === "true";
  if (!productId) {
    return;
  }

  await db.product.update({
    where: { id: productId },
    data: { isActive },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function toggleProductSaleAction(formData: FormData) {
  await ensureAdmin();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) {
    return;
  }

  const product = await db.product.findUnique({
    where: { id: productId },
  });
  if (!product) {
    return;
  }

  if (product.salePriceCents) {
    await db.product.update({
      where: { id: productId },
      data: {
        salePriceCents: null,
        saleStartsAt: null,
        saleEndsAt: null,
      },
    });
  } else {
    await db.product.update({
      where: { id: productId },
      data: {
        salePriceCents: Math.max(1, Math.floor(product.basePriceCents * 0.9)),
        saleStartsAt: null,
        saleEndsAt: null,
      },
    });
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function updateProductStockAction(formData: FormData) {
  await ensureAdmin();
  const productId = String(formData.get("productId") ?? "");
  const stock = Number(formData.get("stock") ?? "0");
  if (!productId || Number.isNaN(stock) || stock < 0) {
    return;
  }

  await db.product.update({
    where: { id: productId },
    data: { stock: Math.floor(stock) },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function deleteProductAction(formData: FormData) {
  await ensureAdmin();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) {
    return;
  }

  await db.product.delete({
    where: { id: productId },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function saveCategoryAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = categoryInputSchema.safeParse({
    slug: String(formData.get("slug") ?? "").trim(),
    nameKa: String(formData.get("nameKa") ?? "").trim(),
    nameEn: String(formData.get("nameEn") ?? "").trim(),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid category");
  }

  if (id) {
    await db.category.update({
      where: { id },
      data: parsed.data,
    });
  } else {
    await db.category.create({
      data: parsed.data,
    });
  }

  revalidatePath("/admin/categories");
  revalidatePath("/products");
}

export async function deleteCategoryAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) {
    return;
  }
  await db.category.delete({
    where: { id },
  });
  revalidatePath("/admin/categories");
  revalidatePath("/products");
}

export async function updateOrderAction(formData: FormData) {
  await ensureAdmin();
  const parsed = orderUpdateSchema.safeParse({
    orderId: String(formData.get("orderId") ?? ""),
    status: String(formData.get("status") ?? "") as OrderStatus,
    fulfillmentNotes: String(formData.get("fulfillmentNotes") ?? ""),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid order update");
  }

  await db.order.update({
    where: { id: parsed.data.orderId },
    data: {
      status: parsed.data.status,
      fulfillmentNotes: parsed.data.fulfillmentNotes || null,
    },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.orderId}`);
}

export async function updateUserRoleAction(formData: FormData) {
  await ensureAdmin();
  const parsed = userRoleSchema.safeParse({
    userId: String(formData.get("userId") ?? ""),
    role: String(formData.get("role") ?? "") as Role,
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid role update");
  }

  await db.user.update({
    where: { id: parsed.data.userId },
    data: { role: parsed.data.role },
  });

  revalidatePath("/admin/users");
}

export async function updateSettingsAction(formData: FormData) {
  await ensureAdmin();
  const featuredIdsRaw = String(formData.get("featuredProductIds") ?? "");
  const parsed = settingsInputSchema.safeParse({
    storeNameKa: String(formData.get("storeNameKa") ?? "").trim(),
    storeNameEn: String(formData.get("storeNameEn") ?? "").trim(),
    contactEmail: String(formData.get("contactEmail") ?? "").trim(),
    defaultCurrency: String(formData.get("defaultCurrency") ?? "").toUpperCase(),
    featuredProductIds: featuredIdsRaw
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid settings");
  }

  await db.storeSettings.upsert({
    where: { id: 1 },
    update: parsed.data,
    create: {
      id: 1,
      ...parsed.data,
    },
  });

  revalidatePath("/admin/settings");
  revalidatePath("/");
}
