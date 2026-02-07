import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ProfileForm } from "@/components/account/profile-form";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("accountProfile");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/account/profile",
  });
}

export default async function AccountProfilePage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account/profile");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      email: true,
      name: true,
      phone: true,
    },
  });

  if (!user) {
    return null;
  }

  return (
    <ProfileForm
      email={user.email}
      initialName={user.name ?? ""}
      initialPhone={user.phone ?? ""}
    />
  );
}
