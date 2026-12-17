import Link from "next/link";

export function Logo({ name = "Ozamiz Car Rental", href = "/" }: { name?: string; href?: string }) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-blue-700 shadow-lg shadow-blue-950/30">
        <RedCar className="size-8" />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[0.95rem] font-bold tracking-tight">{name}</span>
        <span className="block truncate text-[0.7rem] font-medium text-blue-100">Self-drive · Ozamiz</span>
      </span>
    </Link>
  );
}

/** The red car from the favicon (app/icon.svg). */
function RedCar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path fill="#dc2626" d="M6 40v-7c0-2.2 1.5-4 3.6-4.6L18 26l7.2-8.4A6 6 0 0 1 29.8 15.5h11.6a6 6 0 0 1 4.8 2.4L52 26l4.2 1.4A5 5 0 0 1 60 32.2V40a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" />
      <path fill="#bfdbfe" d="M22.5 26l5-6.2a2.5 2.5 0 0 1 2-.9H34V26zM37.5 26v-7.1h3.8a2.5 2.5 0 0 1 2 1L48 26z" />
      <circle cx="19" cy="43" r="7" fill="#1f2937" />
      <circle cx="19" cy="43" r="3" fill="#e5e7eb" />
      <circle cx="47" cy="43" r="7" fill="#1f2937" />
      <circle cx="47" cy="43" r="3" fill="#e5e7eb" />
    </svg>
  );
}
