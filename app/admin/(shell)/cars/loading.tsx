import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { Bone, ListSkeleton, SectionTitleSkeleton } from "@/components/ui/skeleton";
import { card } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Fleet">
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className={cn(card, "flex items-center gap-3 p-3")}>
            <Bone className="aspect-[4/3] w-24 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-4 w-3/4" />
              <Bone className="h-3 w-1/2" />
              <Bone className="h-4 w-20" />
            </div>
          </li>
        ))}
      </ul>
      <SectionTitleSkeleton />
      <ListSkeleton rows={4} className="md:max-w-xl" />
    </AdminScreenSkeleton>
  );
}
