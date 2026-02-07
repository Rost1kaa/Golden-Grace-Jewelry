import { Skeleton } from "@/components/skeleton";

export default function CartLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-52" />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex gap-4 rounded-xl border bg-card p-4">
              <Skeleton className="h-24 w-24 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-36" />
              </div>
            </div>
          ))}
        </div>
        <aside className="rounded-xl border bg-card p-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-8 w-32" />
          <Skeleton className="mt-4 h-10 w-full" />
        </aside>
      </div>
    </div>
  );
}
