import { ScreenSkeleton } from "@/components/ui/screen-skeleton";
import { Bone, ListSkeleton, SectionTitleSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <ScreenSkeleton title="Booking">
      <Bone className="h-28 w-full rounded-3xl" />
      <SectionTitleSkeleton />
      <ListSkeleton rows={3} />
      <Bone className="h-14 w-full rounded-2xl" />
    </ScreenSkeleton>
  );
}
