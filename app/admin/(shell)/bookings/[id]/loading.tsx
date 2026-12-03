import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { Bone, HeroBone } from "@/components/ui/skeleton";
import { card } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <AdminScreenSkeleton
      backHref="/admin/bookings"
      hero={
        <div className="mt-1 space-y-3 rounded-3xl bg-white/10 p-5 ring-1 ring-white/20">
          <div className="flex justify-between">
            <HeroBone className="h-6 w-40" />
            <HeroBone className="h-6 w-24 rounded-full" />
          </div>
          <HeroBone className="h-4 w-56" />
          <div className="grid grid-cols-2 gap-3 pt-2">
            <HeroBone className="h-10 w-28" />
            <HeroBone className="ml-auto h-10 w-28" />
          </div>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <div className={cn(card, "space-y-4 p-4")}>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex justify-between gap-4">
              <Bone className="h-4 w-24" />
              <Bone className="h-4 w-32" />
            </div>
          ))}
        </div>
        <div className="space-y-3">
          <Bone className="aspect-[3/4] w-full rounded-3xl" />
          <Bone className="h-14 w-full rounded-2xl" />
        </div>
      </div>
    </AdminScreenSkeleton>
  );
}
