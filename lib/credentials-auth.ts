import NextAuth from "next-auth";

import { authOptions } from "@/lib/auth";
import { normalizeEmail } from "@/lib/auth-security";
import { checkRateLimit } from "@/lib/rateLimit";
import { createRateLimitResponse } from "@/lib/security-responses";

const authHandler = NextAuth(authOptions);

type CredentialsPayload = {
  email?: string;
  verificationCode?: string;
};

type HandleCredentialsAuthOptions = {
  forwardToPath?: string;
};

function isJsonRequest(request: Request) {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  return contentType.includes("application/json");
}

async function parseCredentialsPayload(request: Request): Promise<CredentialsPayload> {
  const requestClone = request.clone();
  const contentType = requestClone.headers.get("content-type")?.toLowerCase() ?? "";

  if (contentType.includes("application/json")) {
    const payload = (await requestClone.json().catch(() => null)) as Record<string, unknown> | null;

    return {
      email: typeof payload?.email === "string" ? payload.email : undefined,
      verificationCode:
        typeof payload?.verificationCode === "string" ? payload.verificationCode : undefined,
    };
  }

  const rawBody = await requestClone.text();
  if (!rawBody) {
    return {};
  }

  const params = new URLSearchParams(rawBody);

  return {
    email: params.get("email") ?? undefined,
    verificationCode: params.get("verificationCode") ?? undefined,
  };
}

function resolveAuthRateLimitScope(payload: CredentialsPayload) {
  const hasVerificationCode =
    typeof payload.verificationCode === "string" && payload.verificationCode.trim().length > 0;

  return hasVerificationCode ? "auth-verify-email" : "auth-login";
}

async function createNormalizedJsonRequest(request: Request, forwardPath?: string) {
  const payload = (await request
    .clone()
    .json()
    .catch(() => null)) as Record<string, unknown> | null;

  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(payload ?? {})) {
    if (value === null || typeof value === "undefined") {
      continue;
    }

    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      body.set(key, String(value));
    }
  }

  const targetUrl = new URL(request.url);
  if (forwardPath) {
    targetUrl.pathname = forwardPath;
  }

  const headers = new Headers(request.headers);
  headers.set("content-type", "application/x-www-form-urlencoded;charset=UTF-8");

  return new Request(targetUrl.toString(), {
    method: request.method,
    headers,
    body: body.toString(),
  });
}

async function createForwardedRequest(request: Request, pathname: string) {
  const bodyBuffer = await request.arrayBuffer();
  const targetUrl = new URL(request.url);
  targetUrl.pathname = pathname;

  const headers = new Headers(request.headers);

  return new Request(targetUrl.toString(), {
    method: request.method,
    headers,
    body: bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
  });
}

export async function handleCredentialsAuthRequest(
  request: Request,
  options?: HandleCredentialsAuthOptions,
) {
  const credentials = await parseCredentialsPayload(request);
  const email =
    typeof credentials.email === "string" && credentials.email.trim().length > 0
      ? normalizeEmail(credentials.email)
      : null;

  const limitResult = await checkRateLimit({
    request,
    scope: resolveAuthRateLimitScope(credentials),
    email,
  });

  if (!limitResult.success) {
    return createRateLimitResponse(request, limitResult.retryAfterSec, {
      ok: false,
      status: 429,
      url: null,
    });
  }

  if (isJsonRequest(request)) {
    const normalizedJsonRequest = await createNormalizedJsonRequest(
      request,
      options?.forwardToPath,
    );
    return authHandler(normalizedJsonRequest);
  }

  if (options?.forwardToPath) {
    const forwardedRequest = await createForwardedRequest(request, options.forwardToPath);
    return authHandler(forwardedRequest);
  }

  return authHandler(request);
}
