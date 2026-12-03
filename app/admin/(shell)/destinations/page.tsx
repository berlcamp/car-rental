import { AdminScreen } from "@/components/admin/admin-screen";
import { DestinationRow } from "@/components/admin/destination-form";
import { DestinationList } from "@/components/admin/destination-list";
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
        <DestinationList destinations={list} />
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
