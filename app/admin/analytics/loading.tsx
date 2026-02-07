import { Skeleton } from "@/components/skeleton";

export default function AdminAnalyticsLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-44" />
      <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}
