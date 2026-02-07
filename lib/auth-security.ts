import { createHmac, randomBytes, randomInt } from "crypto";

import { env } from "@/lib/env";

const TOKEN_HASH_SECRET = env.NEXTAUTH_SECRET || "change-me-in-env-dev-secret";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function hashSecretValue(rawValue: string) {
  return createHmac("sha256", TOKEN_HASH_SECRET).update(rawValue).digest("hex");
}

export function generatePasswordResetToken() {
  return randomBytes(32).toString("hex");
}

export function generateVerificationCode() {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}
