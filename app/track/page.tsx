import type { Metadata } from "next";
import { TrackForm } from "@/components/booking/track-form";
import { Screen, TopBar } from "@/components/ui/screen";

export const metadata: Metadata = { title: "Track booking" };

export default function TrackPage() {
  return (
    <Screen
      hero={
        <>
          <TopBar backHref="/" title="Track booking" />
          <p className="mt-2 text-2xl font-bold tracking-tight">Find your reservation</p>
          <p className="mt-1 text-sm text-blue-100">Use your booking reference or the mobile number you booked with.</p>
        </>
      }
    >
      <TrackForm />
    </Screen>
  );
}
