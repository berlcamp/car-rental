import { card } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

/**
 * Grey placeholder shapes that match the real screens, so a page swaps in
 * without anything jumping around. Purely decorative: the wrapper announces
 * "Loading" once for screen readers.
 */
export function Bone({ className }: { className?: string }) {
  return <span aria-hidden className={cn("skeleton block rounded-lg", className)} />;
}

/** On the blue hero. */
export function HeroBone({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block animate-pulse rounded-lg bg-white/15", className)} />;
}

export function Loading({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-label="Loading" aria-busy className={cn("space-y-4", className)}>
      {children}
    </div>
  );
}

/** A card of rows: icon/thumb, two lines of text, something on the right. */
export function ListSkeleton({ rows = 5, thumb = "icon", className }: { rows?: number; thumb?: "icon" | "image"; className?: string }) {
  return (
    <div className={cn(card, "divide-y divide-slate-100 overflow-hidden", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <Bone className={thumb === "image" ? "aspect-[4/3] w-24 shrink-0 rounded-2xl" : "size-10 shrink-0 rounded-xl"} />
          <div className="min-w-0 flex-1 space-y-2">
            <Bone className="h-4 w-2/3" />
            <Bone className="h-3 w-1/3" />
          </div>
          <Bone className="h-6 w-16 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={cn(card, "space-y-3 p-4")}>
          <Bone className="size-10 rounded-xl" />
          <Bone className="h-7 w-12" />
          <Bone className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <div className={cn(card, "space-y-5 p-4 md:p-6")}>
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-2">
          <Bone className="h-3.5 w-24" />
          <Bone className="h-14 w-full rounded-2xl" />
        </div>
      ))}
      <Bone className="h-14 w-full rounded-2xl" />
    </div>
  );
}

export function SectionTitleSkeleton() {
  return <Bone className="mx-1 mt-2 h-4 w-32" />;
}
