import Link from "next/link";
import Form from "next/form";
import { Inbox, Plus, Search } from "lucide-react";

import { AdminScreen } from "@/components/admin/admin-screen";
import { BOOKING_SELECT, BookingRow } from "@/components/admin/booking-row";
import { EmptyState } from "@/components/ui/screen";
import { card, heroPill } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/admin";
import { STATUS } from "@/lib/status";
import type { AdminBooking, BookingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: (BookingStatus | "all")[] = ["all", "for_verification", "awaiting_payment", "confirmed", "completed", "rejected", "cancelled", "expired"];

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  const sp = await searchParams;
  const status = (typeof sp.status === "string" && FILTERS.includes(sp.status as BookingStatus) ? sp.status : "all") as BookingStatus | "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const { supabase } = await requireAdmin();

  let query = supabase.from("bookings").select(BOOKING_SELECT).order("created_at", { ascending: false }).limit(100);
  if (status !== "all") query = query.eq("status", status);
  if (q) {
    const safe = q.replace(/[%,()]/g, " ");
    query = query.or(`reference.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_phone.ilike.%${safe}%`);
  }
  const { data } = await query;
  const rows = (data ?? []) as AdminBooking[];

  return (
    <AdminScreen
      title="Bookings"
      action={
        <Link href="/admin/bookings/new" className={heroPill}>
          <Plus className="size-4" /> Add booking
        </Link>
      }
      hero={
        <Form action="/admin/bookings" className="mt-1">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <label className="flex h-12 items-center gap-2 rounded-2xl bg-white/12 px-4 ring-1 ring-white/20 focus-within:bg-white/20">
            <Search className="size-5 text-blue-100" />
            <input name="q" defaultValue={q} placeholder="Name, phone or reference" className="min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-blue-100/70" />
          </label>
        </Form>
      }
    >
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {FILTERS.map((f) => {
          const active = f === status;
          const params = new URLSearchParams();
          if (f !== "all") params.set("status", f);
          if (q) params.set("q", q);
          return (
            <Link
              key={f}
              href={`/admin/bookings${params.size ? `?${params}` : ""}`}
              className={cn(
                "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors",
                active ? "cta-gradient text-white shadow-md shadow-blue-900/20" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
              )}
            >
              {f === "all" ? "All" : STATUS[f].label}
            </Link>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={Inbox}>{q ? `Nothing matches “${q}”.` : "No bookings here yet."}</EmptyState>
      ) : (
        <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
          {rows.map((b) => <BookingRow key={b.id} b={b} />)}
        </ul>
      )}
    </AdminScreen>
  );
}
