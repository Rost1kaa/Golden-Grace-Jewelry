import { Skeleton } from "@/components/skeleton";

export default function AdminEditProductLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-10 w-44" />
      <Skeleton className="h-[640px] w-full rounded-xl" />
    </div>
  );
}
