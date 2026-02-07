import { OrderStatus } from "@prisma/client";

import { db } from "@/lib/db";

export type AnalyticsFilters = {
  preset?: "7d" | "30d";
  from?: Date;
  to?: Date;
  currency?: string;
};

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function subDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() - days);
  return next;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function eachDayOfInterval(start: Date, end: Date) {
  const dates: Date[] = [];
  let cursor = startOfDay(start);
  const endDate = endOfDay(end);

  while (cursor <= endDate) {
    dates.push(new Date(cursor));
    cursor = addDays(cursor, 1);
  }

  return dates;
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateRange(filters: AnalyticsFilters) {
  if (filters.from && filters.to) {
    return {
      from: startOfDay(filters.from),
      to: endOfDay(filters.to),
    };
  }

  const days = filters.preset === "30d" ? 30 : 7;
  return {
    from: startOfDay(subDays(new Date(), days - 1)),
    to: endOfDay(new Date()),
  };
}

function buildDateSeries(from: Date, to: Date) {
  const days = eachDayOfInterval(from, to);
  const map = new Map<string, number>();

  for (const day of days) {
    map.set(formatDateKey(day), 0);
  }

  return map;
}

export async function getRevenueByDay(filters: AnalyticsFilters) {
  const { from, to } = getDateRange(filters);
  const rows = await db.order.findMany({
    where: {
      status: OrderStatus.PAID,
      createdAt: {
        gte: from,
        lte: to,
      },
      ...(filters.currency ? { currency: filters.currency } : {}),
    },
    select: {
      createdAt: true,
      totalCents: true,
    },
  });

  const series = buildDateSeries(from, to);
  for (const row of rows) {
    const key = formatDateKey(startOfDay(row.createdAt));
    series.set(key, (series.get(key) ?? 0) + row.totalCents);
  }

  return Array.from(series.entries()).map(([date, revenueCents]) => ({
    date,
    revenueCents,
  }));
}

export async function getOrdersByDay(filters: AnalyticsFilters) {
  const { from, to } = getDateRange(filters);
  const rows = await db.order.findMany({
    where: {
      status: OrderStatus.PAID,
      createdAt: {
        gte: from,
        lte: to,
      },
      ...(filters.currency ? { currency: filters.currency } : {}),
    },
    select: {
      createdAt: true,
    },
  });

  const series = buildDateSeries(from, to);
  for (const row of rows) {
    const key = formatDateKey(startOfDay(row.createdAt));
    series.set(key, (series.get(key) ?? 0) + 1);
  }

  return Array.from(series.entries()).map(([date, orders]) => ({
    date,
    orders,
  }));
}

export async function getTopProductsByQuantity(filters: AnalyticsFilters) {
  const { from, to } = getDateRange(filters);
  const items = await db.orderItem.findMany({
    where: {
      order: {
        status: OrderStatus.PAID,
        createdAt: {
          gte: from,
          lte: to,
        },
        ...(filters.currency ? { currency: filters.currency } : {}),
      },
    },
    select: {
      productId: true,
      productNameEn: true,
      quantity: true,
    },
  });

  const productMap = new Map<string, { name: string; quantity: number }>();
  for (const item of items) {
    const existing = productMap.get(item.productId);
    if (existing) {
      existing.quantity += item.quantity;
      continue;
    }

    productMap.set(item.productId, {
      name: item.productNameEn,
      quantity: item.quantity,
    });
  }

  return Array.from(productMap.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10)
    .map((item) => ({
      productName: item.name,
      quantity: item.quantity,
    }));
}

export async function getDashboardOverview() {
  const totals = await db.order.aggregate({
    where: { status: OrderStatus.PAID },
    _sum: {
      totalCents: true,
    },
    _count: {
      _all: true,
    },
  });

  const items = await db.orderItem.aggregate({
    where: {
      order: {
        status: OrderStatus.PAID,
      },
    },
    _sum: {
      quantity: true,
    },
  });

  const recentOrders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      orderItems: true,
    },
  });

  return {
    totalRevenueCents: totals._sum.totalCents ?? 0,
    paidOrderCount: totals._count._all ?? 0,
    totalItemsSold: items._sum.quantity ?? 0,
    recentOrders,
  };
}

export function parseRange(
  preset: string | null,
  from?: string | null,
  to?: string | null,
) {
  if (from && to) {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    if (!Number.isNaN(fromDate.getTime()) && !Number.isNaN(toDate.getTime())) {
      return {
        from: startOfDay(fromDate),
        to: endOfDay(toDate),
      };
    }
  }

  const days = preset === "30d" ? 30 : 7;
  return {
    from: startOfDay(subDays(new Date(), days - 1)),
    to: endOfDay(new Date()),
  };
}

export function getPreviousRange(from: Date, to: Date) {
  const days = Math.max(
    1,
    Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)),
  );

  return {
    from: subDays(from, days + 1),
    to: endOfDay(subDays(to, days + 1)),
  };
}

export function normalizeDateLabel(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}
