"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { CalendarPlus, Loader2 } from "lucide-react";

import { addBooking, findAvailableCars, type FormState } from "@/app/actions/admin";
import { SearchPicker, type PickerOption } from "@/components/admin/search-picker";
import { useFormToast } from "@/components/admin/use-form-toast";
import { TIMES } from "@/components/booking/trip-form";
import { CarArt } from "@/components/ui/car-art";
import { button, card, input, label, textarea } from "@/components/ui/styles";
import { SOURCE, STAFF_SOURCES } from "@/lib/source";
import type { AvailableCar, Destination } from "@/lib/types";
import { cn, daysBetween, peso, plural, plusDays } from "@/lib/utils";

type Cars = { key: string; list: AvailableCar[]; error?: string };

/** Staff add a booking for someone who walked in, called or messaged. */
export function NewBookingForm({
  destinations,
  today,
  downpaymentPercent,
  holdHours,
}: {
  destinations: Destination[];
  today: string;
  downpaymentPercent: number;
  holdHours: number;
}) {
  const [destId, setDestId] = useState("");
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(plusDays(today, 1));
  const [carId, setCarId] = useState("");
  const [cars, setCars] = useState<Cars | null>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(addBooking, {});
  useFormToast(state);

  const minDays = destinations.find((d) => d.id === destId)?.min_days ?? 1;
  const days = daysBetween(from, to);
  const key = `${from}|${to}`;

  // Re-check availability when the dates change, and after a failed save
  // (someone may have just taken the car).
  useEffect(() => {
    if (daysBetween(from, to) < 1) return;
    let stale = false;
    findAvailableCars(from, to)
      .catch(() => ({ cars: [], error: "Couldn't load the cars. Change a date to try again." }))
      .then((r) => {
        if (!stale) setCars({ key: `${from}|${to}`, list: r.cars, error: r.error });
      });
    return () => {
      stale = true;
    };
  }, [from, to, state]);

  const loading = days >= 1 && cars?.key !== key;
  const list = !loading && days >= 1 ? (cars?.list ?? []) : [];
  const car = list.find((c) => c.id === carId);
  const total = car ? Number(car.daily_rate) * days : 0;
  const down = Math.round(total * downpaymentPercent) / 100;

  // Nearest first, like the customer's destination list.
  const destOptions: PickerOption[] = [...destinations]
    .sort((a, b) => a.min_days - b.min_days)
    .map((d) => ({
      id: d.id,
      title: d.name,
      subtitle: d.area || undefined,
      group: d.min_days === 1 ? "Nearby · 1 day minimum" : `${d.min_days} days minimum`,
    }));

  const carOptions: PickerOption[] = list.map((c) => ({
    id: c.id,
    title: c.name,
    subtitle: `${c.year ? `${c.year} · ` : ""}${c.seats} seats · ${c.transmission === "manual" ? "Manual" : "Automatic"}`,
    badge: `${peso(c.daily_rate)}/day`,
    group: c.car_type,
    keywords: c.fuel,
    media: <CarArt type={c.car_type} imageUrl={c.image_url} name={c.name} className="aspect-[4/3] w-14 shrink-0 rounded-xl" sizes="56px" />,
  }));

  function pickDest(id: string) {
    setDestId(id);
    const min = destinations.find((d) => d.id === id)?.min_days ?? 1;
    if (days < min) setTo(plusDays(from, min));
  }

  function changeFrom(v: string) {
    if (!v) return;
    setFrom(v);
    if (daysBetween(v, to) < minDays) setTo(plusDays(v, minDays));
  }

  return (
    <form
      // Submitted by hand: a form `action` would clear the fields on an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-4 md:grid-cols-2 md:items-start"
    >
      <div className={cn(card, "space-y-4 p-4")}>
        <fieldset>
          <legend className={label}>How did they reach us?</legend>
          <div className="grid grid-cols-3 gap-2">
            {STAFF_SOURCES.map((v) => (
              <Choice key={v} name="source" value={v} title={SOURCE[v]} />
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="dest" className={label}>Destination</label>
          <SearchPicker
            id="dest"
            name="dest"
            label="Destination"
            placeholder="Choose destination"
            searchPlaceholder="Search city, town or province"
            options={destOptions}
            value={destId}
            onChange={pickDest}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <label htmlFor="from" className={label}>Pickup</label>
            <input id="from" name="from" type="date" required min={today} value={from} onChange={(e) => changeFrom(e.target.value)} className={input} />
          </div>
          <div className="min-w-0">
            <label htmlFor="to" className={label}>Return</label>
            <input id="to" name="to" type="date" required min={plusDays(from, minDays)} value={to} onChange={(e) => e.target.value && setTo(e.target.value)} className={input} />
          </div>
        </div>

        <div>
          <label htmlFor="time" className={label}>Pickup time</label>
          <select id="time" name="time" defaultValue="08:00" className={input}>
            {TIMES.map((t) => <option key={t.v} value={t.v}>{t.label}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="car" className={label}>Car</label>
          <SearchPicker
            id="car"
            name="car"
            label="Car"
            placeholder={loading ? "Checking cars…" : list.length ? "Choose a car" : "No cars available"}
            searchPlaceholder="Search model, type or seats"
            options={carOptions}
            value={carId}
            onChange={setCarId}
            disabled={loading || list.length === 0}
          />
          <p className={cn("mt-2 text-xs", cars?.error && !loading ? "text-red-600" : "text-slate-500")} aria-live="polite">
            {!loading && cars?.error ? cars.error : `Only cars free for these ${plural(Math.max(days, 0), "day")} are listed.`}
          </p>
        </div>
      </div>

      <div className={cn(card, "space-y-4 p-4")}>
        <div>
          <label htmlFor="name" className={label}>Customer name</label>
          <input id="name" name="name" required autoComplete="off" className={input} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Mobile number</label>
          <input id="phone" name="phone" type="tel" required autoComplete="off" className={input} placeholder="0917 123 4567" />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email <span className="font-normal text-slate-400">(optional)</span></label>
          <input id="email" name="email" type="email" autoComplete="off" className={input} />
        </div>
        <div>
          <label htmlFor="notes" className={label}>Notes <span className="font-normal text-slate-400">(optional, the customer can see this)</span></label>
          <textarea id="notes" name="notes" rows={2} className={textarea} />
        </div>

        <fieldset>
          <legend className={label}>Downpayment</legend>
          <div className="grid grid-cols-2 gap-2">
            <Choice name="paid" value="yes" title="Already paid" hint="Confirmed right away" />
            <Choice name="paid" value="no" title="Not yet paid" hint={`Car held for ${plural(holdHours, "hour")}`} />
          </div>
        </fieldset>

        {car && (
          <dl className="space-y-1.5 rounded-2xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200/70">
            <div className="flex justify-between">
              <dt className="text-slate-500">{peso(car.daily_rate)} × {plural(days, "day")}</dt>
              <dd className="money font-bold">{peso(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Downpayment ({downpaymentPercent}%)</dt>
              <dd className="money font-semibold">{peso(down)}</dd>
            </div>
          </dl>
        )}

        <button type="submit" disabled={pending || loading} className={button}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <CalendarPlus className="size-5" />}
          Add booking
        </button>
      </div>
    </form>
  );
}

function Choice({ name, value, title, hint }: { name: string; value: string; title: string; hint?: string }) {
  return (
    <label className="relative flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-2xl border border-slate-200 px-2 py-2 text-center transition-colors hover:bg-slate-50 has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:ring-4 has-focus-visible:ring-blue-500/15">
      <input type="radio" name={name} value={value} required className="absolute inset-0 cursor-pointer opacity-0" />
      <span className="text-sm font-semibold text-slate-900">{title}</span>
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
}
