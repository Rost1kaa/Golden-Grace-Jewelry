import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

type SeedCategory = {
  slug: string;
  nameKa: string;
  nameEn: string;
};

type SeedProduct = {
  slug: string;
  nameKa: string;
  nameEn: string;
  descriptionKa: string;
  descriptionEn: string;
  basePriceCents: number;
  salePriceCents?: number;
  currency: string;
  categorySlug: string;
  tags: string[];
  stock: number;
  isActive?: boolean;
  isArchived?: boolean;
  images: string[];
};

const categories: SeedCategory[] = [
  { slug: "rings", nameKa: "ბეჭდები", nameEn: "Rings" },
  { slug: "necklaces", nameKa: "ყელსაბამები", nameEn: "Necklaces" },
  { slug: "bracelets", nameKa: "სამაჯურები", nameEn: "Bracelets" },
];

const products: SeedProduct[] = [
  {
    slug: "luna-diamond-ring",
    nameKa: "ლუნა ალმასის ბეჭედი",
    nameEn: "Luna Diamond Ring",
    descriptionKa:
      "ელეგანტური 14K ოქროს ბეჭედი ცენტრალური ქვით. ყოველდღიური და სადღესასწაულო სტილისთვის.",
    descriptionEn:
      "Elegant 14K gold ring with a centered stone. Designed for both daily wear and special occasions.",
    basePriceCents: 24900,
    salePriceCents: 19900,
    currency: "GEL",
    categorySlug: "rings",
    tags: ["gold", "diamond", "classic"],
    stock: 12,
    images: [
      "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
      "https://res.cloudinary.com/demo/image/upload/v1698240465/cld-sample-5.jpg",
    ],
  },
  {
    slug: "aurora-silver-ring",
    nameKa: "აურორა ვერცხლის ბეჭედი",
    nameEn: "Aurora Silver Ring",
    descriptionKa: "მინიმალისტური 925 ვერცხლის ბეჭედი დახვეწილი ფორმით.",
    descriptionEn: "Minimalist sterling silver ring with a refined silhouette.",
    basePriceCents: 8900,
    currency: "GEL",
    categorySlug: "rings",
    tags: ["silver", "minimal"],
    stock: 20,
    images: [
      "https://res.cloudinary.com/demo/image/upload/v1698240464/cld-sample.jpg",
    ],
  },
  {
    slug: "starfall-necklace",
    nameKa: "სტარფოლ ყელსაბამი",
    nameEn: "Starfall Necklace",
    descriptionKa: "დახვეწილი ყელსაბამი ვარსკვლავის ფორმის პენდანტით.",
    descriptionEn: "Refined necklace with a star-shaped pendant.",
    basePriceCents: 12900,
    currency: "GEL",
    categorySlug: "necklaces",
    tags: ["pendant", "daily"],
    stock: 15,
    images: [
      "https://res.cloudinary.com/demo/image/upload/v1698240465/cld-sample-4.jpg",
    ],
  },
  {
    slug: "velvet-pearl-necklace",
    nameKa: "ველვეტ მარგალიტის ყელსაბამი",
    nameEn: "Velvet Pearl Necklace",
    descriptionKa: "კლასიკური მარგალიტის ყელსაბამი თანამედროვე დასრულებით.",
    descriptionEn: "Classic pearl necklace with a modern finish.",
    basePriceCents: 18900,
    currency: "GEL",
    categorySlug: "necklaces",
    tags: ["pearl", "classic", "premium"],
    stock: 8,
    images: [
      "https://res.cloudinary.com/demo/image/upload/v1698240466/cld-sample-2.jpg",
    ],
  },
  {
    slug: "nova-chain-bracelet",
    nameKa: "ნოვა ჯაჭვის სამაჯური",
    nameEn: "Nova Chain Bracelet",
    descriptionKa: "მტკიცე და მსუბუქი ჯაჭვის სამაჯური ყოველდღიური გამოყენებისთვის.",
    descriptionEn: "Durable and lightweight chain bracelet for everyday wear.",
    basePriceCents: 9900,
    currency: "GEL",
    categorySlug: "bracelets",
    tags: ["chain", "modern"],
    stock: 25,
    images: [
      "https://res.cloudinary.com/demo/image/upload/v1698240465/cld-sample-3.jpg",
    ],
  },
  {
    slug: "eclipse-bracelet",
    nameKa: "ექლიფს სამაჯური",
    nameEn: "Eclipse Bracelet",
    descriptionKa: "შავი მოოქროვილი აქცენტებით გამორჩეული სამაჯური.",
    descriptionEn: "Statement bracelet with black and gold-plated accents.",
    basePriceCents: 14900,
    currency: "GEL",
    categorySlug: "bracelets",
    tags: ["statement", "gold"],
    stock: 0,
    images: [
      "https://res.cloudinary.com/demo/image/upload/v1698240466/cld-sample.jpg",
    ],
  },
];

async function main() {
  const adminHash = await bcrypt.hash("Admin1234!", 10);
  const userHash = await bcrypt.hash("User1234!", 10);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {
      role: Role.ADMIN,
      passwordHash: adminHash,
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    },
    create: {
      email: "admin@example.com",
      passwordHash: adminHash,
      role: Role.ADMIN,
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {
      role: Role.USER,
      passwordHash: userHash,
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    },
    create: {
      email: "user@example.com",
      passwordHash: userHash,
      role: Role.USER,
      isEmailVerified: true,
      emailVerifiedAt: new Date(),
    },
  });

  const categoryMap = new Map<string, string>();
  for (const category of categories) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        nameKa: category.nameKa,
        nameEn: category.nameEn,
      },
      create: category,
    });
    categoryMap.set(category.slug, created.id);
  }

  const featuredProductIds: string[] = [];

  for (const product of products) {
    const categoryId = categoryMap.get(product.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category: ${product.categorySlug}`);
    }

    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        nameKa: product.nameKa,
        nameEn: product.nameEn,
        descriptionKa: product.descriptionKa,
        descriptionEn: product.descriptionEn,
        basePriceCents: product.basePriceCents,
        salePriceCents: product.salePriceCents ?? null,
        currency: product.currency,
        categoryId,
        tags: product.tags,
        stock: product.stock,
        isActive: product.isActive ?? true,
        isArchived: product.isArchived ?? false,
        images: product.images,
      },
      create: {
        slug: product.slug,
        nameKa: product.nameKa,
        nameEn: product.nameEn,
        descriptionKa: product.descriptionKa,
        descriptionEn: product.descriptionEn,
        basePriceCents: product.basePriceCents,
        salePriceCents: product.salePriceCents ?? null,
        currency: product.currency,
        categoryId,
        tags: product.tags,
        stock: product.stock,
        isActive: product.isActive ?? true,
        isArchived: product.isArchived ?? false,
        images: product.images,
      },
    });

    if (featuredProductIds.length < 4) {
      featuredProductIds.push(created.id);
    }
  }

  await prisma.storeSettings.upsert({
    where: { id: 1 },
    update: {
      storeNameKa: "Golden Grace",
      storeNameEn: "Golden Grace",
      contactEmail: "hello@example.com",
      defaultCurrency: "GEL",
      featuredProductIds,
    },
    create: {
      id: 1,
      storeNameKa: "Golden Grace",
      storeNameEn: "Golden Grace",
      contactEmail: "hello@example.com",
      defaultCurrency: "GEL",
      featuredProductIds,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
