import { AdminScreen } from "@/components/admin/admin-screen";
import { DestinationRow } from "@/components/admin/destination-form";
import { SectionTitle } from "@/components/ui/screen";
import { card } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/admin";
import type { Destination } from "@/lib/types";
import { cn } from "@/lib/utils";

export default async function DestinationsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("destinations").select("*").order("sort_order").order("name");
  const list = (data ?? []) as Destination[];

  return (
    <AdminScreen title="Destinations" hero={<p className="text-sm text-blue-100">Origin is always Ozamiz City. Set the minimum rental per destination.</p>}>
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr] md:items-start">
        <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
          {list.map((d) => <DestinationRow key={d.id} d={d} />)}
        </ul>
        <div className="space-y-3">
          <SectionTitle>Add destination</SectionTitle>
          <ul className={cn(card, "overflow-hidden")}>
            <DestinationRow />
          </ul>
        </div>
      </div>
    </AdminScreen>
  );
}
