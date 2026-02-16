import { NextResponse } from "next/server";

import { createCsrfTokenPair, setCsrfCookie } from "@/lib/csrf";

export const runtime = "nodejs";

export async function GET() {
  const { token, signedToken } = createCsrfTokenPair();

  const response = NextResponse.json({
    csrfToken: token,
  });

  setCsrfCookie(response, signedToken);
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}
