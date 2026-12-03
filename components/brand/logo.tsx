import Link from "next/link";
import { CarFront } from "lucide-react";

export function Logo({ name = "Ozamiz Car Rental", href = "/" }: { name?: string; href?: string }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-blue-700 shadow-lg shadow-blue-950/30">
        <CarFront className="size-6" strokeWidth={2.25} />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[0.95rem] font-bold tracking-tight">{name}</span>
        <span className="block text-[0.7rem] font-medium text-blue-100">Self-drive & with driver · Ozamiz</span>
      </span>
    </Link>
  );
}
