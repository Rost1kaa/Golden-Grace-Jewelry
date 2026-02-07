import { Skeleton } from "@/components/skeleton";

export default function AdminSettingsLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-36" />
      <div className="space-y-3 rounded-xl border bg-card p-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}
