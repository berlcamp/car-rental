import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { FormSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Add booking" backHref="/admin/bookings" hero={<span />}>
      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <FormSkeleton fields={5} />
        <FormSkeleton fields={5} />
      </div>
    </AdminScreenSkeleton>
  );
}
