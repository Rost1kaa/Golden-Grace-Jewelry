import { Skeleton } from "@/components/skeleton";

export default function AdminUsersLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-28" />
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}
