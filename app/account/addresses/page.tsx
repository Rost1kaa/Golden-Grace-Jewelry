import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { AddressesManager } from "@/components/account/addresses-manager";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("accountAddresses");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/account/addresses",
  });
}

export default async function AccountAddressesPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account/addresses");
  }

  const addresses = await db.address.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      country: true,
      city: true,
      postalCode: true,
      addressLine1: true,
      addressLine2: true,
      isDefault: true,
    },
  });

  return <AddressesManager initialAddresses={addresses} />;
}
