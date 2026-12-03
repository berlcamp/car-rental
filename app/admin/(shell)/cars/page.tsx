import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";

import { AdminScreen } from "@/components/admin/admin-screen";
import { CarTypeForm } from "@/components/admin/car-type-form";
import { CarArt } from "@/components/ui/car-art";
import { SectionTitle } from "@/components/ui/screen";
import { card, heroPill } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/admin";
import type { Car, CarType } from "@/lib/types";
import { cn, peso } from "@/lib/utils";

export default async function CarsAdminPage() {
  const { supabase } = await requireAdmin();
  const [{ data: cars }, { data: types }] = await Promise.all([
    supabase.from("cars").select("*, car_types(name, sort_order)").order("name"),
    supabase.from("car_types").select("*").order("sort_order"),
  ]);
  const list = ((cars ?? []) as (Car & { car_types: { name: string; sort_order: number } | null })[]).sort(
    (a, b) => (a.car_types?.sort_order ?? 0) - (b.car_types?.sort_order ?? 0) || a.daily_rate - b.daily_rate,
  );
  const active = list.filter((c) => c.is_active).length;

  return (
    <AdminScreen
      title="Fleet"
      action={
        <Link href="/admin/cars/new" className={heroPill}>
          <Plus className="size-4" /> Add car
        </Link>
      }
      hero={<p className="text-sm text-blue-100">{active} of {list.length} cars open for booking</p>}
    >
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <li key={c.id}>
            <Link href={`/admin/cars/${c.id}`} className={cn(card, "flex items-center gap-3 p-3 transition-transform active:scale-[0.99]", !c.is_active && "opacity-60")}>
              <CarArt type={c.car_types?.name} imageUrl={c.image_url} name={c.name} className="aspect-[4/3] w-24 shrink-0 rounded-2xl" sizes="96px" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-slate-900">{c.name}</span>
                <span className="block truncate text-xs text-slate-500">
                  {c.car_types?.name} · {c.seats} seats{c.plate_no ? ` · ${c.plate_no}` : ""}
                </span>
                <span className="mt-1 flex items-center gap-2">
                  <span className="money text-sm font-bold text-blue-700">{peso(c.daily_rate)}<span className="font-normal text-slate-400">/day</span></span>
                  {!c.is_active && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[0.65rem] font-semibold text-slate-600">Hidden</span>}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-slate-300" />
            </Link>
          </li>
        ))}
      </ul>

      <SectionTitle>Car types</SectionTitle>
      <div className={cn(card, "divide-y divide-slate-100 md:max-w-xl")}>
        {((types ?? []) as CarType[]).map((t) => <CarTypeForm key={t.id} type={t} />)}
        <CarTypeForm />
      </div>
      <p className="px-1 text-xs text-slate-500">The number sets the order types appear in. Each car has its own daily rate.</p>
    </AdminScreen>
  );
}
