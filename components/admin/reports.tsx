import Link from "next/link";
import { Inbox } from "lucide-react";

import { EmptyState, SectionTitle } from "@/components/ui/screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { card } from "@/components/ui/styles";
import { isEarning, tally, vehicleLabel, type Payment, type ReportBooking, type Tally } from "@/lib/reports";
import { SOURCE } from "@/lib/source";
import { STATUS } from "@/lib/status";
import { cn, fmtRange, peso, plural } from "@/lib/utils";

const phDate = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric" });
const sum = <T,>(list: T[], f: (t: T) => number) => list.reduce((n, t) => n + f(t), 0);

export function CollectionsReport({ payments, oneVehicle }: { payments: Payment[]; oneVehicle: boolean }) {
  const down = payments.filter((p) => p.kind === "Downpayment");
  const balance = payments.filter((p) => p.kind === "Balance");
  const cancelled = down.filter((p) => p.booking.status === "cancelled");

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Total collected" value={peso(sum(payments, (p) => p.amount))} className="col-span-2 md:col-span-1" />
        <Stat label="Downpayments" value={peso(sum(down, (p) => p.amount))} />
        <Stat label="Balances" value={peso(sum(balance, (p) => p.amount))} />
      </div>
      <p className="px-1 text-xs text-slate-500">
        Downpayments count on the day a booking is confirmed, balances on the day it&apos;s marked completed.
        {cancelled.length > 0 &&
          ` Includes ${peso(sum(cancelled, (p) => p.amount))} from bookings cancelled after they were confirmed; subtract anything you refunded.`}
      </p>

      {payments.length === 0 ? (
        <EmptyState icon={Inbox}>No collections for these dates.</EmptyState>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 md:items-start">
            <Breakdown title="By payment method" word="payment" rows={tally(payments, (p) => p.method, (p) => p.method, (p) => p.amount)} />
            {!oneVehicle && (
              <Breakdown title="By vehicle" word="payment" rows={tally(payments, (p) => p.booking.car_id, (p) => vehicleLabel(p.booking.cars), (p) => p.amount)} />
            )}
          </div>
          <SectionTitle>{plural(payments.length, "payment")}</SectionTitle>
          <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
            {payments.map((p) => (
              <Row key={p.key} id={p.booking.id} name={p.booking.customer_name} reference={p.booking.reference} vehicle={vehicleLabel(p.booking.cars)} amount={p.amount}>
                <span>{phDate.format(new Date(p.at))} · {p.kind} · {p.method}</span>
                {p.booking.status === "cancelled" && <StatusBadge status="cancelled" />}
              </Row>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export function BookingsReport({ bookings, oneVehicle }: { bookings: ReportBooking[]; oneVehicle: boolean }) {
  const earning = bookings.filter(isEarning);
  const value = (b: ReportBooking) => Number(b.total_amount);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="All bookings" value={String(bookings.length)} />
        <Stat label="Confirmed or completed" value={String(earning.length)} />
        <Stat label="Rental days" value={String(sum(earning, (b) => b.days))} />
        <Stat label="Booking value" value={peso(sum(earning, value))} />
      </div>
      <p className="px-1 text-xs text-slate-500">
        Bookings with a pickup date in this range. Rental days and value count only confirmed and completed bookings.
      </p>

      {bookings.length === 0 ? (
        <EmptyState icon={Inbox}>No bookings for these dates.</EmptyState>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 md:items-start">
            <Breakdown title="By status" word="booking" rows={tally(bookings, (b) => b.status, (b) => STATUS[b.status].label, value)} />
            <Breakdown title="By source (confirmed or completed)" word="booking" rows={tally(earning, (b) => b.source, (b) => SOURCE[b.source], value)} />
            {!oneVehicle && (
              <Breakdown title="By vehicle (confirmed or completed)" word="booking" rows={tally(earning, (b) => b.car_id, (b) => vehicleLabel(b.cars), value)} />
            )}
          </div>
          <SectionTitle>{plural(bookings.length, "booking")}</SectionTitle>
          <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
            {bookings.map((b) => (
              <Row key={b.id} id={b.id} name={b.customer_name} reference={b.reference} vehicle={vehicleLabel(b.cars)} amount={value(b)} muted={!isEarning(b)}>
                <StatusBadge status={b.status} />
                <span>{fmtRange(b.start_date, b.end_date)} · {plural(b.days, "day")} · {SOURCE[b.source]}</span>
              </Row>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn(card, "p-4", className)}>
      <p className="money text-xl font-bold text-slate-900 md:text-2xl">{value}</p>
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}

function Breakdown({ title, word, rows }: { title: string; word: string; rows: Tally[] }) {
  if (rows.length === 0) return null;
  return (
    <section className={cn(card, "p-4")}>
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <ul className="mt-2 divide-y divide-slate-100 text-sm">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">
              <span className="block truncate text-slate-700">{r.label}</span>
              <span className="block text-xs text-slate-500">{plural(r.count, word)}</span>
            </span>
            <span className="money shrink-0 font-semibold text-slate-900">{peso(r.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Row({ id, name, reference, vehicle, amount, muted, children }: {
  id: string;
  name: string;
  reference: string;
  vehicle: string;
  amount: number;
  muted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link href={`/admin/bookings/${id}`} prefetch={false} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50 active:bg-slate-100">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-semibold text-slate-900">{name}</span>
            <span className="money shrink-0 text-xs font-medium text-slate-400">{reference}</span>
          </span>
          <span className="block truncate text-xs text-slate-500">{vehicle}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">{children}</span>
        </span>
        <span className={cn("money shrink-0 text-sm font-bold", muted ? "text-slate-400" : "text-slate-900")}>{peso(amount)}</span>
      </Link>
    </li>
  );
}
