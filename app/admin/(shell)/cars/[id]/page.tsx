import { notFound } from "next/navigation";
import { AdminScreen } from "@/components/admin/admin-screen";
import { CarForm } from "@/components/admin/car-form";
import { requireAdmin } from "@/lib/admin";
import type { Car, CarType } from "@/lib/types";

export default async function EditCarPage({ params }: PageProps<"/admin/cars/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: car }, { data: types }] = await Promise.all([
    supabase.from("cars").select("*").eq("id", id).maybeSingle(),
    supabase.from("car_types").select("*").order("sort_order"),
  ]);
  if (!car) notFound();
  return (
    <AdminScreen title={(car as Car).name} backHref="/admin/cars">
      <CarForm car={car as Car} types={(types ?? []) as CarType[]} />
    </AdminScreen>
  );
}
