import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/actions/admin";
import { AdminPills } from "@/components/admin/nav";
import { TopBar } from "@/components/ui/screen";
import { heroPill } from "@/components/ui/styles";
import { pendingCount } from "@/lib/admin";
import { cn } from "@/lib/utils";

/**
 * Admin screens wear the customer look — blue hero, pale sheet — with nav in
 * the hero on a laptop and a bottom tab bar on a phone (in the layout).
 */
export function AdminScreen({
  title,
  backHref,
  action,
  hero,
  children,
}: {
  title: string;
  backHref?: string;
  action?: React.ReactNode;
  hero?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="screen-page min-h-svh">
      <div className="mx-auto flex min-h-svh w-full max-w-md flex-col md:min-h-0 md:max-w-6xl md:px-8 md:pb-12 md:pt-5">
        <header className="brand-gradient screen-hero px-5 pb-12 pt-[max(env(safe-area-inset-top),0.75rem)] text-white md:px-2 md:pb-6">
          <div className="hidden h-14 items-center justify-between gap-4 md:flex">
            <p className="text-sm font-bold tracking-tight">Admin · Ozamiz Car Rental</p>
            <Suspense fallback={<AdminPills />}>
              <PillsWithBadge />
            </Suspense>
            <form action={signOut}>
              <button type="submit" className={cn(heroPill, "shrink-0 px-3")}>
                <LogOut className="size-4" /> Logout
              </button>
            </form>
          </div>
          <TopBar
            backHref={backHref}
            title={title}
            action={
              <div className="flex items-center gap-2">
                {action}
                <form action={signOut} className="md:hidden">
                  <button type="submit" className={cn(heroPill, "shrink-0 px-3")}>
                    <LogOut className="size-4" /> Logout
                  </button>
                </form>
              </div>
            }
          />
          {hero}
        </header>
        <main className="sheet relative -mt-7 flex-1 rounded-t-[1.75rem] px-4 pb-28 pt-5 md:mt-0 md:flex-none md:rounded-[2rem] md:p-8 md:shadow-2xl md:shadow-blue-950/30">
          <div className="rise-in space-y-4">{children}</div>
        </main>
      </div>
    </div>
  );
}

/** The pending badge streams in on its own, so it never holds up the page. */
async function PillsWithBadge() {
  return <AdminPills badge={await pendingCount()} />;
}
