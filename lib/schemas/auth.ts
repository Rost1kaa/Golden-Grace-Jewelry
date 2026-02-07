import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "passwordMinLength")
  .max(72)
  .regex(/[a-z]/, "passwordRequiresLowercase")
  .regex(/[A-Z]/, "passwordRequiresUppercase")
  .regex(/[0-9]/, "passwordRequiresNumber")
  .regex(/[^A-Za-z0-9]/, "passwordRequiresSpecial");

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

export const registerSchema = z
  .object({
    email: z.string().email(),
    password: passwordSchema,
    confirmPassword: z.string().min(8).max(72),
  })
  .superRefine((value, ctx) => {
    if (value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "passwordsDoNotMatch",
        path: ["confirmPassword"],
      });
    }
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("invalidEmail"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20, "invalidOrExpiredResetToken"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(8).max(72),
  })
  .superRefine((value, ctx) => {
    if (value.newPassword !== value.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "passwordsDoNotMatch",
        path: ["confirmPassword"],
      });
    }
  });

export const verifyEmailCodeSchema = z.object({
  email: z.string().email("invalidEmail"),
  code: z.string().regex(/^\d{6}$/, "invalidVerificationCode"),
});

export const resendVerificationCodeSchema = z.object({
  email: z.string().email("invalidEmail"),
});
