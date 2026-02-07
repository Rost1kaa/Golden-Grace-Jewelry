import { z } from "zod";

import { passwordSchema } from "@/lib/schemas/auth";

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .max(120, "nameTooLong")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(40, "phoneTooLong")
    .optional()
    .or(z.literal("")),
});

export const addressSchema = z.object({
  country: z.string().trim().min(2, "addressCountryMin").max(80, "addressCountryMax"),
  city: z.string().trim().min(2, "addressCityMin").max(80, "addressCityMax"),
  postalCode: z
    .string()
    .trim()
    .max(20, "addressPostalCodeMax")
    .optional()
    .or(z.literal("")),
  addressLine1: z.string().trim().min(4, "addressLine1Min").max(140, "addressLine1Max"),
  addressLine2: z
    .string()
    .trim()
    .max(140, "addressLine2Max")
    .optional()
    .or(z.literal("")),
  isDefault: z.boolean().optional().default(false),
});

export const addressIdSchema = z.object({
  id: z.string().cuid(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8).max(72),
    newPassword: passwordSchema,
    confirmNewPassword: z.string().min(8).max(72),
  })
  .superRefine((value, ctx) => {
    if (value.newPassword === value.currentPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "newPasswordMustDiffer",
        path: ["newPassword"],
      });
    }

    if (value.newPassword !== value.confirmNewPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "passwordsDoNotMatch",
        path: ["confirmNewPassword"],
      });
    }
  });

export const detachPaymentMethodSchema = z.object({
  paymentMethodId: z.string().min(1),
});

export const setDefaultPaymentMethodSchema = z.object({
  paymentMethodId: z.string().min(1),
});
