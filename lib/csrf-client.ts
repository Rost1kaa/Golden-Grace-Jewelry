type CsrfResponse = {
  csrfToken?: string;
};

let csrfTokenCache: string | null = null;
let csrfTokenRequest: Promise<string | null> | null = null;

async function requestCsrfToken() {
  const response = await fetch("/api/csrf", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json().catch(() => null)) as CsrfResponse | null;
  if (!payload?.csrfToken || typeof payload.csrfToken !== "string") {
    return null;
  }

  return payload.csrfToken;
}

export async function getCsrfToken(forceRefresh = false) {
  if (!forceRefresh && csrfTokenCache) {
    return csrfTokenCache;
  }

  if (csrfTokenRequest) {
    return csrfTokenRequest;
  }

  csrfTokenRequest = requestCsrfToken()
    .then((token) => {
      csrfTokenCache = token;
      return token;
    })
    .finally(() => {
      csrfTokenRequest = null;
    });

  return csrfTokenRequest;
}

export function clearCsrfTokenCache() {
  csrfTokenCache = null;
}