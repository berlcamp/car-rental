import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, ExternalLink, FileText, Mail, MapPin, MessageSquare, Phone, Share2, StickyNote, User } from "lucide-react";
import { format } from "date-fns";

import { AdminScreen } from "@/components/admin/admin-screen";
import { BOOKING_SELECT } from "@/components/admin/booking-row";
import { BookingActions } from "@/components/admin/booking-actions";
import { ExtendBooking } from "@/components/admin/extend-booking";
import { CarArt } from "@/components/ui/car-art";
import { SectionTitle } from "@/components/ui/screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { card, outlineButton } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/admin";
import { PROOF_BUCKET } from "@/lib/supabase/config";
import { SOURCE } from "@/lib/source";
import type { AdminBooking } from "@/lib/types";
import { cn, fmtDate, fmtTime, peso, plural } from "@/lib/utils";

export default async function AdminBookingPage({ params }: PageProps<"/admin/bookings/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("bookings").select(BOOKING_SELECT).eq("id", id).maybeSingle();
  if (!data) notFound();
  const b = data as AdminBooking;

  let proofUrl: string | null = null;
  if (b.proof_path) {
    const { data: signed } = await supabase.storage.from(PROOF_BUCKET).createSignedUrl(b.proof_path, 60 * 30);
    proofUrl = signed?.signedUrl ?? null;
  }
  const isPdf = b.proof_path?.toLowerCase().endsWith(".pdf");

  // The car's next booking caps how far this one can be extended.
  let nextPickup: string | null = null;
  if (b.status === "confirmed") {
    const { data: next } = await supabase
      .from("bookings")
      .select("start_date")
      .eq("car_id", b.car_id)
      .neq("id", b.id)
      .in("status", ["awaiting_payment", "for_verification", "confirmed"])
      .gte("start_date", b.end_date)
      .order("start_date")
      .limit(1)
      .maybeSingle();
    nextPickup = next?.start_date ?? null;
  }
  const balance = Number(b.total_amount) - Number(b.downpayment_amount);
  const digits = b.customer_phone.replace(/[^\d+]/g, "");

  return (
    <AdminScreen
      title={b.reference}
      backHref="/admin/bookings"
      hero={
        <div className="mt-1 rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-lg font-bold">{b.customer_name}</p>
            <StatusBadge status={b.status} />
          </div>
          <p className="mt-1 text-sm text-blue-100">
            {b.cars?.name} · {fmtDate(b.start_date, "MMM d")} – {fmtDate(b.end_date, "MMM d")} · {plural(b.days, "day")}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-blue-200">Downpayment</p>
              <p className="money text-2xl font-bold">{peso(b.downpayment_amount)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-blue-200">Total</p>
              <p className="money text-2xl font-bold">{peso(b.total_amount)}</p>
            </div>
          </div>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-[1fr_1fr] md:items-start">
        <div className="space-y-4">
          <SectionTitle>Proof of payment</SectionTitle>
          <div className={cn(card, "overflow-hidden")}>
            {proofUrl ? (
              isPdf ? (
                <a href={proofUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-4 font-semibold text-blue-700">
                  <FileText className="size-6" /> Open PDF proof <ExternalLink className="ml-auto size-4" />
                </a>
              ) : (
                <a href={proofUrl} target="_blank" rel="noreferrer" className="block bg-slate-900/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={proofUrl} alt="Payment screenshot" className="mx-auto max-h-[28rem] w-auto object-contain" />
                </a>
              )
            ) : (
              <p className="p-4 text-sm text-slate-500">No proof uploaded yet.</p>
            )}
            {b.proof_path && (
              <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 p-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Method</dt>
                  <dd className="font-semibold">{b.payment_method === "maya" ? "Maya" : "GCash"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Reference no.</dt>
                  <dd className="money font-semibold">{b.payment_reference || "—"}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Uploaded</dt>
                  <dd className="font-medium">{b.proof_uploaded_at ? format(new Date(b.proof_uploaded_at), "MMM d, yyyy · h:mm a") : "—"}</dd>
                </div>
              </dl>
            )}
          </div>

          <BookingActions id={b.id} status={b.status} hasProof={Boolean(b.proof_path)} />
        </div>

        <div className="space-y-4">
          <SectionTitle>Customer</SectionTitle>
          <div className={cn(card, "overflow-hidden")}>
            <ul className="divide-y divide-slate-100 text-sm">
              <Line icon={User} value={b.customer_name} />
              <Line icon={Phone} value={b.customer_phone} />
              {b.customer_email && <Line icon={Mail} value={b.customer_email} />}
              <Line icon={Share2} value={`Source: ${SOURCE[b.source]}`} />
              {b.notes && <Line icon={StickyNote} value={b.notes} />}
            </ul>
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 p-3">
              <a href={`tel:${digits}`} className={outlineButton}><Phone className="size-4" /> Call</a>
              <a href={`sms:${digits}?body=${encodeURIComponent(`Hi ${b.customer_name.split(" ")[0]}, about your car rental booking ${b.reference}: `)}`} className={outlineButton}>
                <MessageSquare className="size-4" /> Text
              </a>
            </div>
          </div>

          <SectionTitle>Trip</SectionTitle>
          <div className={cn(card, "overflow-hidden")}>
            <div className="flex items-center gap-4 p-4">
              <CarArt type={b.cars?.car_types?.name} imageUrl={b.cars?.image_url} name={b.cars?.name ?? ""} className="aspect-[4/3] w-24 shrink-0 rounded-2xl" sizes="96px" />
              <div className="min-w-0">
                <p className="truncate font-bold">{b.cars?.name}</p>
                <p className="text-xs text-slate-500">{b.cars?.plate_no ?? "No plate on file"}</p>
                <Link href={`/admin/cars/${b.car_id}`} className="text-xs font-semibold text-blue-700">View car</Link>
              </div>
            </div>
            <ul className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
              <Line icon={MapPin} value={`${b.origin} → ${b.destination_name}`} />
              <Line icon={CalendarClock} value={`Pickup ${fmtDate(b.start_date, "EEE, MMM d, yyyy")}${b.pickup_time ? ` · ${fmtTime(b.pickup_time)}` : ""}`} />
              <Line icon={CalendarClock} value={`Return ${fmtDate(b.end_date, "EEE, MMM d, yyyy")}`} />
            </ul>
            <dl className="space-y-1.5 border-t border-slate-100 p-4 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">{peso(b.daily_rate)} × {plural(b.days, "day")}</dt><dd className="money font-semibold">{peso(b.total_amount)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Downpayment ({Number(b.downpayment_percent)}%)</dt><dd className="money font-semibold">{peso(b.downpayment_amount)}</dd></div>
              <div className="flex justify-between"><dt className="font-semibold">Balance on pickup</dt><dd className="money font-bold">{peso(balance)}</dd></div>
            </dl>
            {b.status === "confirmed" && (
              <div className="border-t border-slate-100 p-3">
                <ExtendBooking
                  id={b.id}
                  startDate={b.start_date}
                  endDate={b.end_date}
                  dailyRate={Number(b.daily_rate)}
                  downpayment={Number(b.downpayment_amount)}
                  latestEnd={nextPickup}
                />
              </div>
            )}
          </div>

          {b.admin_notes && (
            <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
              <p className="font-semibold">Note to customer</p>
              <p className="mt-0.5">{b.admin_notes}</p>
            </div>
          )}
          <p className="px-1 text-xs text-slate-400">Booked {format(new Date(b.created_at), "MMM d, yyyy · h:mm a")}</p>
        </div>
      </div>
    </AdminScreen>
  );
}

function Line({ icon: Icon, value }: { icon: React.ComponentType<{ className?: string }>; value: string }) {
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-slate-400" />
      <span className="min-w-0 flex-1 break-words font-medium text-slate-800">{value}</span>
    </li>
  );
}
