"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Timer } from "lucide-react";

export function HoldCountdown({ until }: { until: string }) {
  const router = useRouter();
  const end = new Date(until).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const left = now == null ? null : Math.max(0, end - now);
  useEffect(() => {
    if (left === 0) router.refresh();
  }, [left, router]);

  const h = left == null ? 0 : Math.floor(left / 3_600_000);
  const m = left == null ? 0 : Math.floor((left % 3_600_000) / 60_000);
  const s = left == null ? 0 : Math.floor((left % 60_000) / 1000);
  const urgent = left != null && left < 15 * 60_000;

  return (
    <div className={`flex items-center gap-3 rounded-2xl p-3 ring-1 ${urgent ? "bg-red-50 ring-red-200" : "bg-amber-50 ring-amber-200"}`}>
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${urgent ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
        <Timer className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${urgent ? "text-red-900" : "text-amber-900"}`}>Car reserved for you</p>
        <p className={`text-xs ${urgent ? "text-red-800" : "text-amber-800"}`}>Pay and upload proof before the timer ends.</p>
      </div>
      <p className={`money shrink-0 text-lg font-bold ${urgent ? "text-red-700" : "text-amber-800"}`} aria-live="off">
        {left == null ? "--:--" : `${h > 0 ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`}
      </p>
    </div>
  );
}
