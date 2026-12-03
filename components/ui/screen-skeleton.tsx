import { Screen, TopBar } from "@/components/ui/screen";
import { HeroBone, Loading } from "@/components/ui/skeleton";

/** The customer Screen frame with a title, drawn instantly while data loads. */
export function ScreenSkeleton({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <Screen
      wide={wide}
      hero={
        <>
          <TopBar title={title} />
          <div className="mt-2 space-y-2.5 rounded-3xl bg-white/10 p-4 ring-1 ring-white/20">
            <HeroBone className="h-5 w-48" />
            <HeroBone className="h-4 w-64" />
          </div>
        </>
      }
    >
      <Loading>{children}</Loading>
    </Screen>
  );
}
