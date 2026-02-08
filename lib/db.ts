import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getPrismaDatasourceUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return undefined;

  try {
    const parsedUrl = new URL(rawUrl);
    const isSupabasePooler = parsedUrl.hostname.includes(".pooler.supabase.com");

    if (isSupabasePooler) {
      if (!parsedUrl.searchParams.has("pgbouncer")) {
        parsedUrl.searchParams.set("pgbouncer", "true");
      }
      if (!parsedUrl.searchParams.has("connection_limit")) {
        parsedUrl.searchParams.set("connection_limit", "1");
      }
    }

    return parsedUrl.toString();
  } catch {
    return rawUrl;
  }
}

function createPrismaClient(): PrismaClient {
  const datasourceUrl = getPrismaDatasourceUrl();

  if (!datasourceUrl) {
    return new PrismaClient();
  }

  return new PrismaClient({
    datasources: {
      db: {
        url: datasourceUrl,
      },
    },
  });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
