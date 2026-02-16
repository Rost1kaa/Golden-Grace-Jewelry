import { handleCredentialsAuthRequest } from "@/lib/credentials-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleCredentialsAuthRequest(request);
}
