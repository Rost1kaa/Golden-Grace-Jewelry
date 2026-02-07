import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { getOrdersByDay, getRevenueByDay, getTopProductsByQuantity } from "@/lib/analytics";

export async function GET(request: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const preset = searchParams.get("preset");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const currency = searchParams.get("currency");
  const fromDate = from ? new Date(from) : undefined;
  const toDate = to ? new Date(to) : undefined;
  const hasValidRange =
    !!fromDate &&
    !!toDate &&
    !Number.isNaN(fromDate.getTime()) &&
    !Number.isNaN(toDate.getTime());

  const filters = {
    preset: preset === "30d" ? "30d" : "7d",
    from: hasValidRange ? fromDate : undefined,
    to: hasValidRange ? toDate : undefined,
    currency: currency || undefined,
  } as const;

  const [revenueByDay, ordersByDay, topProductsByQuantity] = await Promise.all([
    getRevenueByDay(filters),
    getOrdersByDay(filters),
    getTopProductsByQuantity(filters),
  ]);

  return NextResponse.json({
    revenueByDay,
    ordersByDay,
    topProductsByQuantity,
  });
}
