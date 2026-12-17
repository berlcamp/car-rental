import Link from "next/link";
import { CalendarCheck2, CarFront, ChevronRight, Clock3, LogIn, MapPinned, Phone, Search, ShieldCheck, Upload, Users, Wallet } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { TripForm } from "@/components/booking/trip-form";
import { CarArt } from "@/components/ui/car-art";
import { Screen, SectionTitle } from "@/components/ui/screen";
import { card, heroPill } from "@/components/ui/styles";
import { getDestinations, getFleetSummary, getSettings } from "@/lib/data";
import { cn, peso, todayPH } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const initial = {
    dest: typeof sp.dest === "string" ? sp.dest : undefined,
    from: typeof sp.from === "string" ? sp.from : undefined,
    to: typeof sp.to === "string" ? sp.to : undefined,
    time: typeof sp.time === "string" ? sp.time : undefined,
  };
  const [destinations, fleet, settings] = await Promise.all([getDestinations(), getFleetSummary(), getSettings()]);
  const today = todayPH();
  const pct = Number(settings?.downpayment_percent ?? 50);

  const rules = [...new Set(destinations.map((d) => d.min_days))]
    .sort((a, b) => a - b)
    .filter((n) => n > 1)
    .map((n) => ({ n, places: destinations.filter((d) => d.min_days === n).map((d) => d.name) }));

  return (
    <Screen
      wide
      hero={
        <>
          <div className="flex h-16 items-center gap-2 sm:gap-3">
            <div className="min-w-0 flex-1">
              <Logo name={settings?.business_name} />
            </div>
            <Link href="/track" className={cn(heroPill, "shrink-0 px-2.5 sm:px-4")}>
              <Search className="hidden size-4 sm:block" />
              <span>Track</span>
            </Link>
          </div>
          <div className="mt-6 md:mt-10">
            <p className="text-sm font-medium text-blue-100">Rent a car from Ozamiz City</p>
            <h1 className="mt-1 text-[1.9rem] font-bold leading-[1.15] tracking-tight md:text-5xl">
              Where are you
              <br className="md:hidden" /> headed next?
            </h1>
            <p className="mt-3 max-w-md text-[0.95rem] text-blue-100/90">
              Pick your dates and destination. We&apos;ll show the cars that are free — reserve with {pct}% down via GCash or Maya.
            </p>
          </div>
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1 text-xs font-medium text-blue-50 [scrollbar-width:none]">
            <Chip icon={ShieldCheck}>Verified fleet</Chip>
            <Chip icon={Wallet}>{pct}% downpayment</Chip>
            <Chip icon={Clock3}>Confirmed same day</Chip>
          </div>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-[1.05fr_1fr] md:items-start md:gap-6">
        <div className="space-y-4 md:sticky md:top-6">
          <TripForm destinations={destinations} today={today} initial={initial} />

          {rules.length > 0 && (
            <div className={cn(card, "p-4")}>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <MapPinned className="size-4 text-blue-600" />
                Minimum rental by destination
              </p>
              <ul className="mt-3 space-y-2.5">
                <li className="flex gap-3 text-sm">
                  <span className="mt-0.5 h-6 shrink-0 rounded-full bg-emerald-50 px-2 text-xs font-semibold leading-6 text-emerald-700 ring-1 ring-emerald-200">1 day</span>
                  <span className="text-slate-600">Ozamiz City and nearby towns</span>
                </li>
                {rules.map((r) => (
                  <li key={r.n} className="flex gap-3 text-sm">
                    <span className="mt-0.5 h-6 shrink-0 rounded-full bg-amber-50 px-2 text-xs font-semibold leading-6 text-amber-700 ring-1 ring-amber-200">{r.n} days</span>
                    <span className="text-slate-600">
                      {r.places.slice(0, 4).join(", ")}
                      {r.places.length > 4 && ` and ${r.places.length - 4} more`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <SectionTitle>How booking works</SectionTitle>
          <ol className={cn(card, "divide-y divide-slate-100")}>
            {[
              { icon: CalendarCheck2, title: "Choose trip & dates", text: "Destination, pickup and return." },
              { icon: CarFront, title: "Pick an available car", text: "Only cars free on your dates are shown." },
              { icon: Upload, title: `Pay ${pct}% & upload proof`, text: "GCash or Maya. We confirm your booking." },
            ].map((s, i) => (
              <li key={s.title} className="flex items-center gap-4 p-4">
                <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                  <s.icon className="size-6" />
                  <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-blue-600 text-[0.65rem] font-bold text-white ring-2 ring-white">{i + 1}</span>
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900">{s.title}</span>
                  <span className="block text-sm text-slate-500">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <SectionTitle>Our fleet</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            {fleet.map((t) => (
              <div key={t.name} className={cn(card, "overflow-hidden")}>
                <CarArt type={t.name} imageUrl={t.image} name={t.name} className="aspect-[16/10]" sizes="(min-width: 768px) 240px, 50vw" />
                <div className="p-3">
                  <p className="font-semibold text-slate-900">{t.name}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Users className="size-3.5" /> Up to {t.seats} · {t.count} {t.count === 1 ? "unit" : "units"}
                  </p>
                  <p className="mt-1.5 text-sm">
                    <span className="text-slate-500">from </span>
                    <span className="money font-bold text-blue-700">{peso(t.from)}</span>
                    <span className="text-slate-500">/day</span>
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link href="/track" className={cn(card, "flex min-h-[5rem] items-center gap-4 p-4 transition-transform active:scale-[0.98]")}>
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sky-500 text-white shadow-md shadow-sky-900/15">
              <Search className="size-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900">Already booked?</span>
              <span className="block text-sm text-slate-500">Track your booking or upload payment</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-slate-400" />
          </Link>

          {settings?.contact_phone && (
            <a href={`tel:${settings.contact_phone}`} className="flex items-center justify-center gap-2 py-2 text-sm font-medium text-slate-500 hover:text-blue-700">
              <Phone className="size-4" /> Questions? Call {settings.contact_phone}
            </a>
          )}
        </div>
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-sm text-slate-500">
        <p>© {new Date().getFullYear()} {settings?.business_name || "Ozamiz Car Rental"}</p>
        {/* /admin sends signed-in admins to the dashboard, everyone else to sign-in. */}
        <Link href="/admin" className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium hover:bg-slate-100 hover:text-blue-700">
          <LogIn className="size-4" /> Login
        </Link>
      </footer>
    </Screen>
  );
}

function Chip({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 ring-1 ring-white/20">
      <Icon className="size-3.5" />
      {children}
    </span>
  );
}
