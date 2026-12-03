import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { Bone, HeroBone, ListSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Bookings" hero={<HeroBone className="mt-1 h-12 w-full rounded-2xl" />}>
      <div className="flex gap-2 overflow-hidden">
        {["w-14", "w-28", "w-24", "w-24", "w-20"].map((w, i) => (
          <Bone key={i} className={`h-10 shrink-0 rounded-full ${w}`} />
        ))}
      </div>
      <ListSkeleton rows={7} />
    </AdminScreenSkeleton>
  );
}
