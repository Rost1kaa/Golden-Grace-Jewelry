import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { getCloudinary } from "@/lib/cloudinary";
import { env } from "@/lib/env";

function isPlaceholderCloudinaryValue(value: string) {
  const normalized = value.trim().toLowerCase();
  return (
    !normalized ||
    normalized.includes("your-cloud-name") ||
    normalized.includes("your-api-key") ||
    normalized.includes("your-api-secret") ||
    normalized.startsWith("replace-with")
  );
}

function hasValidCloudinaryConfig() {
  return (
    !isPlaceholderCloudinaryValue(env.CLOUDINARY_CLOUD_NAME) &&
    !isPlaceholderCloudinaryValue(env.CLOUDINARY_API_KEY) &&
    !isPlaceholderCloudinaryValue(env.CLOUDINARY_API_SECRET)
  );
}

export async function POST(request: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | {
        timestamp?: number;
        folder?: string;
      }
    | null;

  const timestamp = body?.timestamp;
  if (!timestamp) {
    return NextResponse.json({ error: "MISSING_TIMESTAMP" }, { status: 400 });
  }

  if (!hasValidCloudinaryConfig()) {
    return NextResponse.json({ error: "CLOUDINARY_NOT_CONFIGURED" }, { status: 500 });
  }

  const folder = body?.folder ?? "jewelry-products";

  let signature = "";
  try {
    const cloudinary = getCloudinary();
    signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
      },
      env.CLOUDINARY_API_SECRET,
    );
  } catch (error) {
    console.error("Cloudinary signature generation failed", error);
    return NextResponse.json({ error: "CLOUDINARY_SIGNATURE_FAILED" }, { status: 500 });
  }

  return NextResponse.json({
    signature,
    timestamp,
    folder,
    apiKey: env.CLOUDINARY_API_KEY,
    cloudName: env.CLOUDINARY_CLOUD_NAME,
  });
}
