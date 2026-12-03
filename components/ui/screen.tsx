import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One screen: a blue hero on top, a pale sheet sliding up over it. On a phone
 * that's the whole viewport; on a laptop the whole page turns blue and the
 * sheet becomes a wide rounded panel — the same app, given room.
 */
export function Screen({
  hero,
  children,
  wide = false,
  footer,
}: {
  hero: React.ReactNode;
  children: React.ReactNode;
  wide?: boolean;
  footer?: React.ReactNode;
}) {
  return (
    <div className="screen-page min-h-svh">
      <div
        className={cn(
          "mx-auto flex min-h-svh w-full max-w-md flex-col md:min-h-0 md:px-8 md:pb-12 md:pt-6",
          wide ? "md:max-w-5xl" : "md:max-w-2xl",
        )}
      >
        <header className="brand-gradient screen-hero px-5 pb-12 pt-[max(env(safe-area-inset-top),0.75rem)] text-white md:px-2 md:pb-8">
          {hero}
        </header>
        <main className="sheet relative -mt-7 flex-1 rounded-t-[1.75rem] px-4 pb-[max(env(safe-area-inset-bottom),2.5rem)] pt-5 md:mt-0 md:flex-none md:rounded-[2rem] md:p-8 md:shadow-2xl md:shadow-blue-950/30">
          <div className="rise-in space-y-4">{children}</div>
        </main>
        {footer}
      </div>
    </div>
  );
}

export function TopBar({
  backHref,
  title,
  action,
}: {
  backHref?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex h-14 items-center gap-1">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Back"
          className="-ml-2.5 grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/10 active:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronLeft className="size-7" strokeWidth={2.25} />
        </Link>
      )}
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h1>
      {action}
    </div>
  );
}

export function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn("px-1 pt-2 text-sm font-semibold text-slate-500", className)}>{children}</h2>;
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-10 text-center ring-1 ring-slate-900/5">
      <div className="grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
        <Icon className="size-7" />
      </div>
      {title && <p className="text-base font-semibold text-slate-900">{title}</p>}
      <p className="max-w-xs text-[0.95rem] text-slate-600">{children}</p>
      {action}
    </div>
  );
}
