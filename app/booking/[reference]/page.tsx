import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  CarFront,
  Check,
  CircleX,
  Hourglass,
  MapPin,
  Phone,
  SearchX,
  User,
} from "lucide-react";

import { HoldCountdown } from "@/components/booking/countdown";
import { PaymentPanel } from "@/components/booking/payment-panel";
import { CarArt } from "@/components/ui/car-art";
import { CopyButton } from "@/components/ui/copy-button";
import { EmptyState, Screen, SectionTitle, TopBar } from "@/components/ui/screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { buttonSm, card } from "@/components/ui/styles";
import { getSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { CustomerBooking } from "@/lib/types";
import { cn, fmtDate, fmtTime, peso, plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

export default async function BookingPage({ params, searchParams }: PageProps<"/booking/[reference]">) {
  const { reference } = await params;
  const sp = await searchParams;
  const token = typeof sp.t === "string" && UUID.test(sp.t) ? sp.t : null;

  let booking: CustomerBooking | null = null;
  if (token) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("get_booking", { p_reference: reference, p_token: token });
    booking = (data as CustomerBooking | null) ?? null;
  }

  if (!booking || !token) {
    return (
      <Screen hero={<TopBar backHref="/" title="Booking" />}>
        <EmptyState icon={SearchX} title="Booking not found" action={<Link href="/track" className={buttonSm}>Find my booking</Link>}>
          This link may be incomplete. Look up your booking with its reference and your mobile number.
        </EmptyState>
      </Screen>
    );
  }

  const settings = await getSettings();
  const b = booking;
  const balance = Number(b.total_amount) - Number(b.downpayment_amount);
  const canPay = b.status === "awaiting_payment" || b.status === "rejected";

  return (
    <Screen
      hero={
        <>
          <TopBar backHref="/" title="Your booking" />
          <div className="rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wide text-blue-200">Reference</p>
              <StatusBadge status={b.status} />
            </div>
            <div className="mt-1 flex items-center gap-3">
              <p className="money text-[1.9rem] font-bold tracking-wide">{b.reference}</p>
              <CopyButton value={b.reference} onDark />
            </div>
            <p className="mt-2 text-sm text-blue-100">
              {b.car.name} · Ozamiz City → {b.destination}
            </p>
          </div>
        </>
      }
    >
      <Progress status={b.status} />

      {b.status === "awaiting_payment" && b.hold_expires_at && <HoldCountdown until={b.hold_expires_at} />}

      {b.status === "rejected" && (
        <Notice tone="red" icon={CircleX} title="We couldn't verify your payment">
          {b.admin_notes || "Please check the amount and upload a clearer screenshot."}
        </Notice>
      )}

      {b.status === "for_verification" && (
        <Notice tone="sky" icon={Hourglass} title="We're checking your payment">
          You sent {peso(b.downpayment_amount)} via {b.payment_method === "maya" ? "Maya" : "GCash"}. We&apos;ll confirm your booking shortly — keep this page or your reference number.
        </Notice>
      )}

      {b.status === "confirmed" && (
        <Notice tone="emerald" icon={BadgeCheck} title="You're all set!">
          Your {b.car.name} is reserved. Please bring a valid driver&apos;s license and pay the remaining {peso(balance)} on pickup.
          {b.admin_notes ? <span className="mt-1 block font-medium">{b.admin_notes}</span> : null}
        </Notice>
      )}

      {b.status === "completed" && (
        <Notice tone="emerald" icon={BadgeCheck} title="Trip completed">
          Thank you for riding with us. We hope to see you again!
        </Notice>
      )}

      {(b.status === "expired" || b.status === "cancelled") && (
        <Notice tone="slate" icon={CircleX} title={b.status === "expired" ? "Reservation expired" : "Booking cancelled"}>
          {b.status === "expired"
            ? "No payment was received in time, so the car was released."
            : b.admin_notes || "This booking was cancelled."}{" "}
          <Link href="/" className="font-semibold text-blue-700 underline-offset-2 hover:underline">Book again</Link>
        </Notice>
      )}

      {canPay && (
        <PaymentPanel
          bookingId={b.id}
          reference={b.reference}
          token={token}
          amount={Number(b.downpayment_amount)}
          settings={settings}
          initialMethod={b.payment_method}
        />
      )}

      <SectionTitle>Trip details</SectionTitle>
      <div className={cn(card, "overflow-hidden")}>
        <div className="flex items-center gap-4 p-4">
          <CarArt type={b.car.type} imageUrl={b.car.image_url} name={b.car.name} className="aspect-[4/3] w-24 shrink-0 rounded-2xl" sizes="96px" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{b.car.type}</p>
            <p className="truncate font-bold text-slate-900">{b.car.name}</p>
            <p className="text-xs capitalize text-slate-500">
              {b.car.seats} seats · {b.car.transmission} · {b.car.fuel}
            </p>
          </div>
        </div>
        <ul className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
          <Item icon={MapPin} label="Route" value={`Ozamiz City → ${b.destination}`} />
          <Item
            icon={CalendarClock}
            label="Pickup"
            value={`${fmtDate(b.start_date, "EEE, MMM d, yyyy")}${b.pickup_time ? ` · ${fmtTime(b.pickup_time)}` : ""}`}
          />
          <Item icon={CalendarClock} label="Return" value={`${fmtDate(b.end_date, "EEE, MMM d, yyyy")} · ${plural(b.days, "day")}`} />
          <Item icon={User} label="Renter" value={b.customer_name} />
          <Item icon={Phone} label="Mobile" value={b.customer_phone} />
        </ul>
      </div>

      <SectionTitle>Payment</SectionTitle>
      <dl className={cn(card, "space-y-2 p-4 text-sm")}>
        <div className="flex justify-between">
          <dt className="text-slate-500">{peso(b.daily_rate)} × {plural(b.days, "day")}</dt>
          <dd className="money font-semibold text-slate-900">{peso(b.total_amount)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Downpayment ({Number(b.downpayment_percent)}%)</dt>
          <dd className={cn("money font-semibold", b.status === "confirmed" || b.status === "completed" ? "text-emerald-700" : "text-slate-900")}>
            {peso(b.downpayment_amount)}
            {(b.status === "confirmed" || b.status === "completed") && " ✓"}
          </dd>
        </div>
        <div className="flex justify-between border-t border-slate-100 pt-2">
          <dt className="font-semibold text-slate-900">Balance on pickup</dt>
          <dd className="money font-bold text-slate-900">{peso(balance)}</dd>
        </div>
      </dl>

      <div className="rounded-2xl bg-blue-50 p-4 text-sm text-blue-900 ring-1 ring-blue-100">
        <p className="font-semibold">Save this page</p>
        <p className="mt-0.5 text-blue-800/90">
          Bookmark it, or find it later on <Link href="/track" className="font-semibold underline underline-offset-2">Track booking</Link> with{" "}
          <b>{b.reference}</b> and your mobile number.
        </p>
      </div>

      {settings.contact_phone && (
        <a href={`tel:${settings.contact_phone}`} className="flex items-center justify-center gap-2 py-2 text-sm font-medium text-slate-500 hover:text-blue-700">
          <Phone className="size-4" /> Need help? Call {settings.contact_phone}
        </a>
      )}
    </Screen>
  );
}

function Progress({ status }: { status: CustomerBooking["status"] }) {
  const steps = [
    { label: "Reserved", icon: CarFront },
    { label: "Paid", icon: Hourglass },
    { label: "Confirmed", icon: BadgeCheck },
  ];
  const at =
    status === "confirmed" || status === "completed" ? 3 : status === "for_verification" ? 2 : status === "awaiting_payment" || status === "rejected" ? 1 : 0;
  if (at === 0) return null;
  return (
    <ol className={cn(card, "flex items-center justify-between gap-1 px-4 py-3")} aria-label="Booking progress">
      {steps.map((s, i) => {
        const done = i < at;
        const current = i === at - 1;
        return (
          <li key={s.label} className="flex flex-1 items-center gap-1 last:flex-none">
            <span className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full",
                  done ? "cta-gradient text-white shadow-md shadow-blue-900/20" : "bg-slate-100 text-slate-400",
                  current && "ring-4 ring-blue-100",
                )}
              >
                {done && !current ? <Check className="size-4" strokeWidth={3} /> : <s.icon className="size-4" />}
              </span>
              <span className={cn("text-[0.7rem] font-semibold", done ? "text-slate-900" : "text-slate-400")}>{s.label}</span>
            </span>
            {i < steps.length - 1 && <span className={cn("mb-5 h-0.5 flex-1 rounded-full", i < at - 1 ? "bg-blue-500" : "bg-slate-200")} />}
          </li>
        );
      })}
    </ol>
  );
}

const TONES = {
  red: "bg-red-50 ring-red-200 text-red-900 [&_svg]:text-red-600",
  sky: "bg-sky-50 ring-sky-200 text-sky-900 [&_svg]:text-sky-600",
  emerald: "bg-emerald-50 ring-emerald-200 text-emerald-900 [&_svg]:text-emerald-600",
  slate: "bg-slate-100 ring-slate-200 text-slate-800 [&_svg]:text-slate-500",
};

function Notice({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: keyof typeof TONES;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex gap-3 rounded-3xl p-4 ring-1", TONES[tone])}>
      <Icon className="mt-0.5 size-6 shrink-0" />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm opacity-90">{children}</p>
      </div>
    </div>
  );
}

function Item({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Icon className="size-4 shrink-0 text-slate-400" />
      <span className="w-16 shrink-0 text-slate-500">{label}</span>
      <span className="min-w-0 flex-1 text-right font-medium text-slate-900">{value}</span>
    </li>
  );
}
