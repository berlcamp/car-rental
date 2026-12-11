import { AdminScreen } from "@/components/admin/admin-screen";
import { NewBookingForm } from "@/components/admin/new-booking-form";
import { requireAdmin } from "@/lib/admin";
import { getDestinations, getSettings } from "@/lib/data";
import { todayPH } from "@/lib/utils";

export default async function NewBookingPage() {
  await requireAdmin();
  const [destinations, settings] = await Promise.all([getDestinations(), getSettings()]);
  return (
    <AdminScreen title="Add booking" backHref="/admin/bookings">
      <NewBookingForm
        destinations={destinations}
        today={todayPH()}
        downpaymentPercent={Number(settings.downpayment_percent)}
        holdHours={settings.hold_hours}
      />
    </AdminScreen>
  );
}
