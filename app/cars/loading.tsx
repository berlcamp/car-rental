import { ScreenSkeleton } from "@/components/ui/screen-skeleton";
import { Bone } from "@/components/ui/skeleton";
import { card } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

export default function Loading() {
  return (
    <ScreenSkeleton title="Available cars" wide>
      <Bone className="mx-1 h-4 w-40" />
      <div className="flex gap-2 overflow-hidden">
        {["w-16", "w-24", "w-20", "w-20"].map((w, i) => (
          <Bone key={i} className={`h-10 shrink-0 rounded-full ${w}`} />
        ))}
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className={cn(card, "overflow-hidden")}>
            <Bone className="aspect-[16/9] w-full rounded-none" />
            <div className="space-y-2.5 p-4">
              <div className="flex justify-between gap-3">
                <Bone className="h-5 w-40" />
                <Bone className="h-5 w-20" />
              </div>
              <Bone className="h-3.5 w-32" />
              <Bone className="mt-3 h-11 w-full rounded-xl" />
            </div>
          </li>
        ))}
      </ul>
    </ScreenSkeleton>
  );
}
