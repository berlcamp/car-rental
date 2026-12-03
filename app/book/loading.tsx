import { ScreenSkeleton } from "@/components/ui/screen-skeleton";
import { Bone, FormSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <ScreenSkeleton title="Review & reserve">
      <Bone className="aspect-[16/9] w-full rounded-3xl" />
      <FormSkeleton fields={3} />
    </ScreenSkeleton>
  );
}
