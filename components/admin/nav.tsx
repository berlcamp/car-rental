"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarRange, CarFront, ChartColumn, LayoutGrid, MapPinned, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export const ADMIN_TABS = [
  { href: "/admin", label: "Home", icon: LayoutGrid },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarRange },
  { href: "/admin/cars", label: "Fleet", icon: CarFront },
  { href: "/admin/destinations", label: "Places", icon: MapPinned },
  { href: "/admin/reports", label: "Reports", icon: ChartColumn },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function isActive(path: string, href: string) {
  return href === "/admin" ? path === "/admin" : path.startsWith(href);
}

/** Phone: a fixed bottom tab bar, like a banking app. */
export function AdminTabBar({ badge }: { badge?: number }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Admin"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-6">
        {ADMIN_TABS.map((t) => {
          const active = isActive(path, t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-[0.7rem] font-semibold transition-colors",
                  active ? "text-blue-700" : "text-slate-500 hover:text-slate-700",
                )}
              >
                <span className={cn("grid h-8 w-12 place-items-center rounded-full transition-colors", active && "bg-blue-50")}>
                  <t.icon className="size-5" strokeWidth={active ? 2.4 : 2} />
                </span>
                {t.label}
                {t.href === "/admin/bookings" && badge ? (
                  <span className="absolute right-[18%] top-2 grid min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[0.65rem] font-bold leading-5 text-white ring-2 ring-white">
                    {badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Laptop: the same destinations as pills on the blue. */
export function AdminPills({ badge }: { badge?: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="hidden items-center gap-1 md:flex">
      {ADMIN_TABS.map((t) => {
        const active = isActive(path, t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition-colors",
              active ? "bg-white text-blue-800 shadow-md shadow-blue-950/20" : "text-blue-50 hover:bg-white/10",
            )}
          >
            <t.icon className="size-4" />
            {t.label}
            {t.href === "/admin/bookings" && badge ? (
              <span className="grid min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[0.65rem] font-bold leading-5 text-white">{badge}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
