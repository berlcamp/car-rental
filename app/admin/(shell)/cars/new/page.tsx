import { AdminScreen } from "@/components/admin/admin-screen";
import { CarForm } from "@/components/admin/car-form";
import { requireAdmin } from "@/lib/admin";
import type { CarType } from "@/lib/types";

export default async function NewCarPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("car_types").select("*").order("sort_order");
  return (
    <AdminScreen title="Add car" backHref="/admin/cars">
      <CarForm types={(data ?? []) as CarType[]} />
    </AdminScreen>
  );
}
