import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { Bone, FormSkeleton, SectionTitleSkeleton } from "@/components/ui/skeleton";
import { card } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Destinations">
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr] md:items-start">
        <div className="space-y-3">
          <Bone className="h-14 w-full rounded-3xl" />
          <Bone className="mx-1 h-3 w-64" />
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className={cn(card, "flex items-center gap-3 px-4 py-3")}>
              <div className="flex-1 space-y-2">
                <Bone className="h-4 w-40" />
                <Bone className="h-3 w-28" />
              </div>
              <Bone className="size-4" />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <SectionTitleSkeleton />
          <FormSkeleton fields={3} />
        </div>
      </div>
    </AdminScreenSkeleton>
  );
}
