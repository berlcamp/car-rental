import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { Bone, FormSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Add car" backHref="/admin/cars" hero={<span />}>
      <div className="grid gap-4 md:grid-cols-[1fr_1.2fr] md:items-start">
        <Bone className="aspect-[4/3] w-full rounded-3xl" />
        <FormSkeleton fields={6} />
      </div>
    </AdminScreenSkeleton>
  );
}
