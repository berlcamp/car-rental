import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { Bone, ListSkeleton, StatGridSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Reports">
      <Bone className="h-12 w-full rounded-2xl" />
      <Bone className="h-44 w-full rounded-3xl" />
      <StatGridSkeleton />
      <ListSkeleton rows={6} />
    </AdminScreenSkeleton>
  );
}
