import type { Metadata } from "next";
import Link from "next/link";
import { Fuel, Settings2, TriangleAlert, Users } from "lucide-react";

import { BookForm } from "@/components/booking/book-form";
import { TripSummary } from "@/components/booking/trip-summary";
import { CarArt } from "@/components/ui/car-art";
import { EmptyState, Screen, TopBar } from "@/components/ui/screen";
import { buttonSm, card } from "@/components/ui/styles";
import { getDestinations, getSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { parseTrip, tripQuery } from "@/lib/trip";
import type { AvailableCar } from "@/lib/types";
import { cn, peso } from "@/lib/utils";

export const metadata: Metadata = { title: "Reserve your car" };
export const dynamic = "force-dynamic";

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const sp = await searchParams;
  const [destinations, settings] = await Promise.all([getDestinations(), getSettings()]);
  const parsed = parseTrip(sp, destinations);
  const carId = typeof sp.car === "string" ? sp.car : "";

  if ("error" in parsed) {
    return (
      <Screen hero={<TopBar backHref="/" title="Reserve" />}>
        <EmptyState icon={TriangleAlert} title="Let's fix your trip" action={<Link href="/" className={buttonSm}>Start over</Link>}>
          {parsed.error}
        </EmptyState>
      </Screen>
    );
  }
  const { trip } = parsed;
  const q = tripQuery({ dest: trip.dest.id, from: trip.from, to: trip.to, time: trip.time });

  // Re-check against live availability rather than trusting the link.
  const supabase = await createClient();
  const { data } = await supabase.rpc("available_cars", { p_start: trip.from, p_end: trip.to });
  const car = ((data ?? []) as AvailableCar[]).find((c) => c.id === carId);

  if (!car) {
    return (
      <Screen hero={<TopBar backHref={`/cars?${q}`} title="Reserve" />}>
        <EmptyState icon={TriangleAlert} title="This car was just taken" action={<Link href={`/cars?${q}`} className={buttonSm}>See other cars</Link>}>
          It&apos;s no longer free for your dates. Other cars may still be available.
        </EmptyState>
      </Screen>
    );
  }

  const pct = Number(settings.downpayment_percent);
  const total = Number(car.daily_rate) * trip.days;
  const down = Math.round(total * pct) / 100;

  return (
    <Screen
      hero={
        <>
          <TopBar backHref={`/cars?${q}`} title="Review & reserve" />
          <TripSummary destination={trip.dest.name} from={trip.from} to={trip.to} time={trip.time} days={trip.days} />
        </>
      }
    >
      <div className={cn(card, "overflow-hidden")}>
        <div className="flex items-center gap-4 p-4">
          <CarArt type={car.car_type} imageUrl={car.image_url} name={car.name} className="aspect-[4/3] w-28 shrink-0 rounded-2xl" sizes="112px" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{car.car_type}</p>
            <p className="truncate text-lg font-bold text-slate-900">{car.name}</p>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1"><Users className="size-3.5" />{car.seats}</span>
              <span className="inline-flex items-center gap-1 capitalize"><Settings2 className="size-3.5" />{car.transmission}</span>
              <span className="inline-flex items-center gap-1 capitalize"><Fuel className="size-3.5" />{car.fuel}</span>
            </p>
          </div>
        </div>
        <dl className="space-y-2 border-t border-slate-100 p-4 text-sm">
          <Row label={`${peso(car.daily_rate)} × ${trip.days} ${trip.days === 1 ? "day" : "days"}`} value={peso(total)} />
          <Row label="Total rental" value={peso(total)} strong />
          <div className="mt-2 flex items-center justify-between rounded-2xl bg-emerald-50 px-3 py-3 ring-1 ring-emerald-200">
            <dt className="font-semibold text-emerald-900">Downpayment due now ({pct}%)</dt>
            <dd className="money text-lg font-bold text-emerald-700">{peso(down)}</dd>
          </div>
          <Row label="Balance on pickup" value={peso(total - down)} />
        </dl>
      </div>

      <BookForm
        hidden={{ car: car.id, dest: trip.dest.id, from: trip.from, to: trip.to, time: trip.time }}
        downpayment={down}
        downPct={pct}
        holdHours={settings.hold_hours}
      />
    </Screen>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className={strong ? "font-semibold text-slate-900" : "text-slate-500"}>{label}</dt>
      <dd className={cn("money", strong ? "font-bold text-slate-900" : "text-slate-700")}>{value}</dd>
    </div>
  );
}
