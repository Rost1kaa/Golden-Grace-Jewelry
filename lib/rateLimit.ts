import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_LABEL = "15 m";

type RateLimitRecord = {
  count: number;
  resetAtMs: number;
};

type GlobalRateLimitState = typeof globalThis & {
  __goldenGraceMemoryRateLimitStore?: Map<string, RateLimitRecord>;
  __goldenGraceUpstashRateLimiter?: Ratelimit;
  __goldenGraceRateLimitConfigWarningShown?: boolean;
};

const globalRateLimitState = globalThis as GlobalRateLimitState;

export type RateLimitScope =
  | "auth-login"
  | "auth-register"
  | "auth-forgot-password"
  | "auth-reset-password"
  | "auth-verify-email"
  | "auth-resend-verification"
  | "contact";

export type CheckRateLimitInput = {
  request: Request;
  scope: RateLimitScope;
  email?: string | null;
};

export type CheckRateLimitResult =
  | {
      success: true;
    }
  | {
      success: false;
      retryAfterSec: number;
    };

function isLocalDevelopment() {
  return process.env.NODE_ENV === "development";
}

function hasUpstashConfig() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

function getMemoryStore() {
  if (!globalRateLimitState.__goldenGraceMemoryRateLimitStore) {
    globalRateLimitState.__goldenGraceMemoryRateLimitStore = new Map<string, RateLimitRecord>();
  }
  return globalRateLimitState.__goldenGraceMemoryRateLimitStore;
}

function getUpstashRateLimiter() {
  if (!hasUpstashConfig()) {
    return null;
  }

  if (!globalRateLimitState.__goldenGraceUpstashRateLimiter) {
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL as string,
      token: process.env.UPSTASH_REDIS_REST_TOKEN as string,
    });

    globalRateLimitState.__goldenGraceUpstashRateLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_LABEL),
      analytics: true,
      prefix: "golden-grace:ratelimit",
    });
  }

  return globalRateLimitState.__goldenGraceUpstashRateLimiter;
}

function warnMissingRateLimitConfig() {
  if (globalRateLimitState.__goldenGraceRateLimitConfigWarningShown) {
    return;
  }

  globalRateLimitState.__goldenGraceRateLimitConfigWarningShown = true;
  console.error(
    "Rate limiting is running without Upstash credentials in non-development mode. " +
      "Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.",
  );
}

function resolveClientIp(request: Request) {
  const headerCandidates = [
    "x-forwarded-for",
    "x-real-ip",
    "x-vercel-forwarded-for",
    "cf-connecting-ip",
    "x-client-ip",
  ];

  for (const headerName of headerCandidates) {
    const rawValue = request.headers.get(headerName);
    if (!rawValue) {
      continue;
    }

    const firstValue = rawValue
      .split(",")
      .map((item) => item.trim())
      .find(Boolean);

    if (firstValue) {
      return firstValue;
    }
  }

  return "unknown";
}

function normalizeEmailForRateLimit(email?: string | null) {
  if (!email) {
    return null;
  }

  const normalized = email.trim().toLowerCase();
  return normalized.length > 0 ? normalized : null;
}

function getRateLimitKeys(scope: RateLimitScope, ip: string, email?: string | null) {
  const keys = [`${scope}:ip:${ip}`];
  const normalizedEmail = normalizeEmailForRateLimit(email);

  if (normalizedEmail) {
    keys.push(`${scope}:email:${normalizedEmail}`);
  }

  return keys;
}

function runInMemoryLimit(identifier: string): CheckRateLimitResult {
  const now = Date.now();
  const store = getMemoryStore();
  const existing = store.get(identifier);

  const current: RateLimitRecord =
    !existing || existing.resetAtMs <= now
      ? {
          count: 0,
          resetAtMs: now + RATE_LIMIT_WINDOW_MS,
        }
      : existing;

  current.count += 1;
  store.set(identifier, current);

  if (current.count <= RATE_LIMIT_MAX_REQUESTS) {
    return { success: true };
  }

  return {
    success: false,
    retryAfterSec: Math.max(1, Math.ceil((current.resetAtMs - now) / 1000)),
  };
}

async function runUpstashLimit(identifier: string): Promise<CheckRateLimitResult> {
  const limiter = getUpstashRateLimiter();
  if (!limiter) {
    if (!isLocalDevelopment()) {
      warnMissingRateLimitConfig();
      return {
        success: false,
        retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
      };
    }

    return runInMemoryLimit(identifier);
  }

  try {
    const result = await limiter.limit(identifier);

    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      retryAfterSec: Math.max(1, Math.ceil((result.reset - Date.now()) / 1000)),
    };
  } catch (error) {
    console.error("Rate limit check failed", error);

    if (isLocalDevelopment()) {
      return runInMemoryLimit(identifier);
    }

    return {
      success: false,
      retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
    };
  }
}

export async function checkRateLimit({
  request,
  scope,
  email,
}: CheckRateLimitInput): Promise<CheckRateLimitResult> {
  const ip = resolveClientIp(request);
  const keys = getRateLimitKeys(scope, ip, email);

  for (const key of keys) {
    const result = await runUpstashLimit(key);
    if (!result.success) {
      return result;
    }
  }

  return { success: true };
}