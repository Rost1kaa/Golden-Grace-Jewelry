import { Skeleton } from "@/components/skeleton";

export default function AdminOrdersLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-32" />
      <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
      <Skeleton className="h-[420px] w-full rounded-xl" />
    </div>
  );
}
