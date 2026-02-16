import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

import { env } from "@/lib/env";

const CSRF_COOKIE_NAME = "gg-csrf-token";
const CSRF_HEADER_NAME = "x-csrf-token";
const CSRF_COOKIE_MAX_AGE_SECONDS = 60 * 60;
const CSRF_SIGNING_SECRET = env.NEXTAUTH_SECRET || "change-me-in-env-dev-secret";

function signCsrfToken(token: string) {
  return createHmac("sha256", CSRF_SIGNING_SECRET).update(token).digest("hex");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function getCookieValue(cookieHeader: string | null, cookieName: string) {
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";");
  for (const cookie of cookies) {
    const separatorIndex = cookie.indexOf("=");
    if (separatorIndex < 0) {
      continue;
    }

    const name = cookie.slice(0, separatorIndex).trim();
    if (name !== cookieName) {
      continue;
    }

    return decodeURIComponent(cookie.slice(separatorIndex + 1).trim());
  }

  return null;
}

export function createCsrfTokenPair() {
  const token = randomBytes(32).toString("hex");
  const signature = signCsrfToken(token);

  return {
    token,
    signedToken: `${token}.${signature}`,
  };
}

export function setCsrfCookie(response: NextResponse, signedToken: string) {
  response.cookies.set({
    name: CSRF_COOKIE_NAME,
    value: signedToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CSRF_COOKIE_MAX_AGE_SECONDS,
  });
}

export function validateCsrfRequest(request: Request) {
  const headerToken = request.headers.get(CSRF_HEADER_NAME)?.trim();
  const signedCookieToken = getCookieValue(request.headers.get("cookie"), CSRF_COOKIE_NAME);

  if (!headerToken || !signedCookieToken) {
    return false;
  }

  const [cookieToken, cookieSignature] = signedCookieToken.split(".");

  if (!cookieToken || !cookieSignature) {
    return false;
  }

  if (!safeEqual(cookieToken, headerToken)) {
    return false;
  }

  const expectedSignature = signCsrfToken(cookieToken);
  return safeEqual(cookieSignature, expectedSignature);
}

export const csrfHeaderName = CSRF_HEADER_NAME;