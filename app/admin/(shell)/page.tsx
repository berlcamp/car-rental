import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, CalendarCheck2, ChevronRight, Hourglass, Inbox, Wallet } from "lucide-react";
import { format } from "date-fns";

import { AdminScreen } from "@/components/admin/admin-screen";
import { BOOKING_SELECT, BookingRow } from "@/components/admin/booking-row";
import { EmptyState, SectionTitle } from "@/components/ui/screen";
import { card } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/admin";
import type { AdminBooking } from "@/lib/types";
import { cn, peso, plusDays, todayPH } from "@/lib/utils";

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const today = todayPH();
  const monthStart = today.slice(0, 8) + "01";

  const [toVerify, upcoming, pickups, returns, month] = await Promise.all([
    supabase.from("bookings").select(BOOKING_SELECT).eq("status", "for_verification").order("proof_uploaded_at"),
    supabase.from("bookings").select(BOOKING_SELECT).eq("status", "confirmed").gte("start_date", today).lte("start_date", plusDays(today, 7)).order("start_date").limit(8),
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "confirmed").eq("start_date", today),
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "confirmed").eq("end_date", today),
    supabase.from("bookings").select("downpayment_amount, total_amount, status").in("status", ["confirmed", "completed"]).gte("start_date", monthStart),
  ]);

  const verify = (toVerify.data ?? []) as AdminBooking[];
  const soon = (upcoming.data ?? []) as AdminBooking[];
  const monthRows = month.data ?? [];
  const collected = monthRows.reduce((s, r) => s + Number(r.downpayment_amount), 0);
  const booked = monthRows.reduce((s, r) => s + Number(r.total_amount), 0);

  return (
    <AdminScreen
      title="Dashboard"
      hero={
        <div className="mt-2 rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-sm">
          <p className="text-sm text-blue-100">Bookings value · {format(new Date(today), "MMMM")}</p>
          <p className="money mt-0.5 text-[2.1rem] font-bold leading-tight tracking-tight md:text-5xl">{peso(booked)}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-blue-100">
            <Wallet className="size-3.5" /> {peso(collected)} downpayments received · {monthRows.length} bookings
          </p>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat href="/admin/bookings?status=for_verification" icon={Hourglass} tone="bg-sky-500" label="To verify" value={verify.length} highlight={verify.length > 0} />
        <Stat href="/admin/bookings?status=confirmed" icon={CalendarCheck2} tone="cta-gradient" label="Next 7 days" value={soon.length} />
        <Stat href="/admin/bookings?status=confirmed" icon={ArrowUpRight} tone="bg-emerald-500" label="Pickups today" value={pickups.count ?? 0} />
        <Stat href="/admin/bookings?status=confirmed" icon={ArrowDownLeft} tone="bg-violet-500" label="Returns today" value={returns.count ?? 0} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <section className="space-y-3">
          <SectionTitle>Payments to verify</SectionTitle>
          {verify.length === 0 ? (
            <EmptyState icon={Inbox}>No payments waiting. New proofs show up here.</EmptyState>
          ) : (
            <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
              {verify.map((b) => <BookingRow key={b.id} b={b} />)}
            </ul>
          )}
        </section>
        <section className="space-y-3">
          <SectionTitle>Upcoming confirmed trips</SectionTitle>
          {soon.length === 0 ? (
            <EmptyState icon={CalendarCheck2}>No confirmed pickups in the next 7 days.</EmptyState>
          ) : (
            <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
              {soon.map((b) => <BookingRow key={b.id} b={b} />)}
            </ul>
          )}
          <Link href="/admin/bookings" className="flex h-12 items-center justify-center gap-1 text-sm font-semibold text-blue-700">
            All bookings <ChevronRight className="size-4" />
          </Link>
        </section>
      </div>
    </AdminScreen>
  );
}

function Stat({
  href,
  icon: Icon,
  tone,
  label,
  value,
  highlight,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <Link href={href} className={cn(card, "flex flex-col gap-3 p-4 transition-transform active:scale-[0.98]", highlight && "ring-2 ring-sky-300")}>
      <span className={cn("grid size-10 place-items-center rounded-xl text-white shadow-md shadow-blue-900/15", tone)}>
        <Icon className="size-5" />
      </span>
      <span>
        <span className="money block text-2xl font-bold text-slate-900">{value}</span>
        <span className="block text-xs font-medium text-slate-500">{label}</span>
      </span>
    </Link>
  );
}
