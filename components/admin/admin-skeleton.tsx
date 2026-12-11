import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { AdminPills } from "@/components/admin/nav";
import { HeroBone, Loading } from "@/components/ui/skeleton";

/**
 * The AdminScreen frame (blue hero + sheet) drawn instantly while a page's
 * data loads. Static on purpose: no database calls, so Next.js can prefetch
 * it and show it the moment a link is tapped.
 */
export function AdminScreenSkeleton({
  title,
  backHref,
  hero,
  children,
}: {
  title?: string;
  backHref?: string;
  hero?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="screen-page min-h-svh">
      <div className="mx-auto flex min-h-svh w-full max-w-md flex-col md:min-h-0 md:max-w-6xl md:px-8 md:pb-12 md:pt-5">
        <header className="brand-gradient screen-hero px-5 pb-12 pt-[max(env(safe-area-inset-top),0.75rem)] text-white md:px-2 md:pb-6">
          <div className="hidden h-14 items-center justify-between gap-4 md:flex">
            <p className="text-sm font-bold tracking-tight">Admin · Ozamiz Car Rental</p>
            <AdminPills />
            <span className="h-11 w-24" />
          </div>
          <div className="flex h-14 items-center gap-1">
            {backHref && (
              <Link href={backHref} aria-label="Back" className="-ml-2.5 grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10">
                <ChevronLeft className="size-7" strokeWidth={2.25} />
              </Link>
            )}
            {title ? <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h1> : <HeroBone className="h-5 w-40" />}
          </div>
          {hero ?? <HeroBone className="h-4 w-56" />}
        </header>
        <main className="sheet relative -mt-7 flex-1 rounded-t-[1.75rem] px-4 pb-28 pt-5 md:mt-0 md:flex-none md:rounded-[2rem] md:p-8 md:shadow-2xl md:shadow-blue-950/30">
          <Loading>{children}</Loading>
        </main>
      </div>
    </div>
  );
}
