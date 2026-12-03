import { AdminScreen } from "@/components/admin/admin-screen";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/admin";
import type { PaymentSettings } from "@/lib/types";

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("payment_settings").select("*").eq("id", 1).single();
  return (
    <AdminScreen title="Payment settings" hero={<p className="text-sm text-blue-100">Where customers send the downpayment.</p>}>
      <SettingsForm s={data as PaymentSettings} />
    </AdminScreen>
  );
}
