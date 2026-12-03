import type { Metadata } from "next";
import Link from "next/link";
import { CalendarX2, TriangleAlert } from "lucide-react";

import { CarList } from "@/components/booking/car-list";
import { TripSummary } from "@/components/booking/trip-summary";
import { EmptyState, Screen, TopBar } from "@/components/ui/screen";
import { buttonSm } from "@/components/ui/styles";
import { getDestinations, getSettings } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { parseTrip, tripQuery } from "@/lib/trip";
import type { AvailableCar } from "@/lib/types";
import { plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Available cars" };
export const dynamic = "force-dynamic";

export default async function CarsPage({ searchParams }: PageProps<"/cars">) {
  const sp = await searchParams;
  const [destinations, settings] = await Promise.all([getDestinations(), getSettings()]);
  const parsed = parseTrip(sp, destinations);
  const editHref = `/?${new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][])}`;

  if ("error" in parsed) {
    return (
      <Screen hero={<TopBar backHref={editHref} title="Available cars" />}>
        <EmptyState
          icon={TriangleAlert}
          title="Let's fix your trip"
          action={<Link href={editHref} className={buttonSm}>Edit trip</Link>}
        >
          {parsed.error}
        </EmptyState>
      </Screen>
    );
  }

  const { trip } = parsed;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("available_cars", { p_start: trip.from, p_end: trip.to });
  const cars = (data ?? []) as AvailableCar[];
  const query = tripQuery({ dest: trip.dest.id, from: trip.from, to: trip.to, time: trip.time });

  return (
    <Screen
      wide
      hero={
        <>
          <TopBar backHref={editHref} title="Available cars" />
          <TripSummary destination={trip.dest.name} from={trip.from} to={trip.to} time={trip.time} days={trip.days} editHref={editHref} />
        </>
      }
    >
      {error ? (
        <EmptyState icon={TriangleAlert} title="Couldn't load cars">
          Please refresh the page in a moment.
        </EmptyState>
      ) : cars.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="All cars are booked"
          action={<Link href={editHref} className={buttonSm}>Try other dates</Link>}
        >
          No cars are free for these {plural(trip.days, "day")}. Try moving your dates by a day or two.
        </EmptyState>
      ) : (
        <>
          <p className="px-1 text-sm text-slate-500">
            <span className="font-semibold text-slate-900">{plural(cars.length, "car")}</span> free for your trip
          </p>
          <CarList cars={cars} days={trip.days} downPct={Number(settings.downpayment_percent)} query={query} />
        </>
      )}
    </Screen>
  );
}
