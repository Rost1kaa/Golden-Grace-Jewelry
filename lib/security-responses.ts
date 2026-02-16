import { NextResponse } from "next/server";

import { resolveRequestLocale } from "@/lib/request-locale";
import { getSecurityMessage } from "@/lib/security-messages";

type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
type JsonObject = { [key: string]: JsonValue };
type JsonArray = JsonValue[];

export function createRateLimitResponse(
  request: Request,
  retryAfterSec: number,
  extraBody?: JsonObject,
) {
  const locale = resolveRequestLocale(request.headers.get("accept-language"));
  const response = NextResponse.json(
    {
      error: "RATE_LIMITED",
      code: "rateLimited",
      message: getSecurityMessage(locale, "rateLimit"),
      ...(extraBody ?? {}),
    },
    { status: 429 },
  );
  response.headers.set("Retry-After", String(Math.max(1, retryAfterSec)));
  return response;
}

export function createInvalidRequestResponse(request: Request) {
  const locale = resolveRequestLocale(request.headers.get("accept-language"));
  return NextResponse.json(
    {
      error: "INVALID_REQUEST",
      code: "invalidRequest",
      message: getSecurityMessage(locale, "invalidRequest"),
    },
    { status: 403 },
  );
}