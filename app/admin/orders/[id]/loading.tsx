import { Skeleton } from "@/components/skeleton";

export default function AdminOrderDetailsLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-36" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  );
}
