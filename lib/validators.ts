import { OrderStatus, Role } from "@prisma/client";
import { z } from "zod";

import { LOCALES } from "@/lib/i18n/locales";

const localeEnum = z.enum(LOCALES);

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().max(99),
});

export const checkoutSchema = z.object({
  locale: localeEnum.default("en"),
  customerEmail: z.string().email(),
  shippingAddress: z.object({
    fullName: z.string().min(2).max(120),
    phone: z.string().min(5).max(30),
    country: z.string().min(2).max(80),
    city: z.string().min(2).max(80),
    postalCode: z.string().min(2).max(20),
    line1: z.string().min(4).max(140),
    line2: z.string().max(140).optional().or(z.literal("")),
  }),
  items: z.array(checkoutItemSchema).min(1),
});

export const productInputSchema = z
  .object({
    slug: z.string().min(3).max(120),
    nameKa: z.string().min(2).max(160),
    nameEn: z.string().min(2).max(160),
    descriptionKa: z.string().min(8),
    descriptionEn: z.string().min(8),
    basePriceCents: z.number().int().positive(),
    salePriceCents: z.number().int().positive().nullable(),
    saleStartsAt: z.date().nullable(),
    saleEndsAt: z.date().nullable(),
    currency: z.string().min(3).max(3),
    categoryId: z.string().min(1),
    tags: z.array(z.string().min(1)).default([]),
    stock: z.number().int().min(0),
    images: z.array(z.string().url()).min(1),
    isActive: z.boolean().default(true),
    isArchived: z.boolean().default(false),
  })
  .superRefine((value, ctx) => {
    if (value.salePriceCents !== null && value.salePriceCents >= value.basePriceCents) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "saleMustBeLowerThanBase",
        path: ["salePriceCents"],
      });
    }
    if (value.saleStartsAt && value.saleEndsAt && value.saleStartsAt > value.saleEndsAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "saleStartMustBeBeforeEnd",
        path: ["saleStartsAt"],
      });
    }
  });

export const categoryInputSchema = z.object({
  slug: z.string().min(2).max(100),
  nameKa: z.string().min(2).max(120),
  nameEn: z.string().min(2).max(120),
});

export const orderUpdateSchema = z.object({
  orderId: z.string().min(1),
  status: z.nativeEnum(OrderStatus),
  fulfillmentNotes: z.string().max(2000).optional().or(z.literal("")),
});

export const userRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(Role),
});

export const settingsInputSchema = z.object({
  storeNameKa: z.string().min(2).max(180),
  storeNameEn: z.string().min(2).max(180),
  contactEmail: z.string().email(),
  defaultCurrency: z.string().length(3),
  featuredProductIds: z.array(z.string()),
});
