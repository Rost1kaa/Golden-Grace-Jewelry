import type { MetadataRoute } from "next";

import { db } from "@/lib/db";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ["", "/products", "/about", "/contact", "/login", "/register"];
  const staticEntries = staticPages.map((path) => ({
    url: absoluteUrl(path || "/"),
    lastModified: new Date(),
  }));

  try {
    const products = await db.product.findMany({
      where: {
        isActive: true,
        isArchived: false,
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    });

    const productEntries = products.map((product) => ({
      url: absoluteUrl(`/products/${product.slug}`),
      lastModified: product.updatedAt,
    }));

    return [...staticEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
