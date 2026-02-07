import { Skeleton } from "@/components/skeleton";

export default function AdminCategoriesLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-36" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  );
}
