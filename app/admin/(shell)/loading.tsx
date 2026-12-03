import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { HeroBone, ListSkeleton, SectionTitleSkeleton, StatGridSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AdminScreenSkeleton
      title="Dashboard"
      hero={
        <div className="mt-2 space-y-3 rounded-3xl bg-white/10 p-5 ring-1 ring-white/20">
          <HeroBone className="h-4 w-44" />
          <HeroBone className="h-10 w-48" />
          <HeroBone className="h-3 w-64" />
        </div>
      }
    >
      <StatGridSkeleton />
      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <section className="space-y-3">
          <SectionTitleSkeleton />
          <ListSkeleton rows={3} />
        </section>
        <section className="space-y-3">
          <SectionTitleSkeleton />
          <ListSkeleton rows={4} />
        </section>
      </div>
    </AdminScreenSkeleton>
  );
}
