import { AdminScreenSkeleton } from "@/components/admin/admin-skeleton";
import { FormSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <AdminScreenSkeleton title="Payment settings">
      <div className="md:max-w-2xl">
        <FormSkeleton fields={7} />
      </div>
    </AdminScreenSkeleton>
  );
}
