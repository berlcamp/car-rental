import Link from "next/link";
import { TriangleAlert } from "lucide-react";

import { AdminScreen } from "@/components/admin/admin-screen";
import { ReportFilters, type ReportTab } from "@/components/admin/report-filters";
import { BookingsReport, CollectionsReport } from "@/components/admin/reports";
import type { PickerOption } from "@/components/admin/search-picker";
import { CarArt } from "@/components/ui/car-art";
import { EmptyState } from "@/components/ui/screen";
import { requireAdmin } from "@/lib/admin";
import { paymentsIn, rangeInstants, REPORT_FIELDS, reportRange, type CollectionBooking, type ReportBooking } from "@/lib/reports";
import { cn, fmtRange, plusDays, todayPH } from "@/lib/utils";

const TABS: { id: ReportTab; label: string }[] = [
  { id: "collections", label: "Collections" },
  { id: "bookings", label: "Bookings" },
];

type Vehicle = { id: string; name: string; plate_no: string | null; image_url: string | null; is_active: boolean; car_types: { name: string; sort_order: number } | null };
type Result = { data: unknown[] | null; error: { message: string; code?: string } | null };

const PAGE = 1000; // Supabase returns at most this many rows at a time

/** Every row, so long date ranges don't quietly come up short. */
async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<Result>): Promise<{ rows: T[]; error: Result["error"] }> {
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await page(rows.length, rows.length + PAGE - 1);
    if (error) return { rows: [], error };
    rows.push(...((data ?? []) as T[]));
    if ((data?.length ?? 0) < PAGE) return { rows, error: null };
  }
}

export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const today = todayPH();
  const tab: ReportTab = sp.tab === "bookings" ? "bookings" : "collections";
  const { from, to } = reportRange(sp.from, sp.to, today);

  const { data: carRows } = await supabase.from("cars").select("id, name, plate_no, image_url, is_active, car_types(name, sort_order)").order("name");
  const cars = ((carRows ?? []) as unknown as Vehicle[]).sort((a, b) => (a.car_types?.sort_order ?? 0) - (b.car_types?.sort_order ?? 0));
  const car = cars.find((c) => c.id === sp.car)?.id ?? "all";

  const vehicles: PickerOption[] = [
    { id: "all", title: "All vehicles", group: "Everything" },
    ...cars.map((c) => ({
      id: c.id,
      title: c.name,
      subtitle: [c.plate_no, !c.is_active && "Hidden from booking"].filter(Boolean).join(" · ") || undefined,
      group: c.car_types?.name ?? "Other",
      media: <CarArt type={c.car_types?.name} imageUrl={c.image_url} name={c.name} className="aspect-[4/3] w-12 shrink-0 rounded-xl" sizes="48px" />,
    })),
  ];

  const lastMonthEnd = plusDays(today.slice(0, 8) + "01", -1);
  const presets = [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: plusDays(today, -6), to: today },
    { label: "This month", from: today.slice(0, 8) + "01", to: today },
    { label: "Last month", from: lastMonthEnd.slice(0, 8) + "01", to: lastMonthEnd },
    { label: "This year", from: today.slice(0, 5) + "01-01", to: today },
  ];

  let report: React.ReactNode;
  if (tab === "collections") {
    const { start, end } = rangeInstants(from, to);
    const { rows, error } = await fetchAll<CollectionBooking>((a, b) => {
      const q = supabase
        .from("bookings")
        .select(`${REPORT_FIELDS}, confirmed_at, completed_at`)
        .or(`and(confirmed_at.gte.${start},confirmed_at.lt.${end}),and(completed_at.gte.${start},completed_at.lt.${end})`);
      return (car === "all" ? q : q.eq("car_id", car)).order("id").range(a, b);
    });
    report = error ? <ReportError error={error} /> : <CollectionsReport payments={paymentsIn(rows, start, end)} oneVehicle={car !== "all"} />;
  } else {
    const { rows, error } = await fetchAll<ReportBooking>((a, b) => {
      const q = supabase.from("bookings").select(REPORT_FIELDS).gte("start_date", from).lte("start_date", to);
      return (car === "all" ? q : q.eq("car_id", car)).order("start_date", { ascending: false }).order("id").range(a, b);
    });
    report = error ? <ReportError error={error} /> : <BookingsReport bookings={rows} oneVehicle={car !== "all"} />;
  }

  const vehicleName = cars.find((c) => c.id === car)?.name ?? "All vehicles";

  return (
    <AdminScreen title="Reports" hero={<p className="text-sm text-blue-100">{fmtRange(from, to)} · {vehicleName}</p>}>
      <nav aria-label="Report" className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/60 p-1">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin/reports?${new URLSearchParams({ tab: t.id, from, to, car })}`}
            aria-current={t.id === tab ? "page" : undefined}
            className={cn(
              "flex h-11 items-center justify-center rounded-xl text-sm font-semibold transition-colors",
              t.id === tab ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <ReportFilters key={`${tab}|${from}|${to}|${car}`} tab={tab} from={from} to={to} car={car} vehicles={vehicles} presets={presets} />
      {report}
    </AdminScreen>
  );
}

function ReportError({ error }: { error: { message: string; code?: string } }) {
  return (
    <EmptyState icon={TriangleAlert} title="Couldn't load this report">
      {error.code === "42703"
        ? "The database needs an update first. Run supabase/migrations/0005_collection_dates.sql, then refresh."
        : "Refresh the page to try again."}
    </EmptyState>
  );
}
