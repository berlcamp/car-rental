import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The car's photo, or — until an admin uploads one — a clean side-profile
 * illustration of its body type on a soft tile, so the fleet never shows a
 * broken image or a grey box.
 */

type Shape = { body: string; glass: string[]; wheels: [number, number] };

const SHAPES: Record<string, Shape> = {
  sedan: {
    body: "M18 100c0-12 8-18 24-20l50-7 34-26c6-5 14-7 22-7h60c10 0 18 3 26 9l28 24 30 6c10 2 14 10 14 20v6c0 4-3 6-7 6H25c-4 0-7-2-7-6z",
    glass: ["M104 73l30-23c4-3 9-4 16-4h28v27z", "M186 46h24c8 0 14 3 20 8l20 19h-64z"],
    wheels: [84, 244],
  },
  mpv: {
    body: "M18 102c0-12 6-20 22-22l40-6 30-30c6-6 14-9 24-9h108c12 0 20 4 26 12l26 30c10 3 14 10 14 20v8c0 4-3 6-7 6H25c-4 0-7-2-7-6z",
    glass: ["M92 74l26-26c4-4 9-6 15-6h40v32z", "M181 42h46v32h-46z", "M235 42h4c8 0 13 3 17 8l20 24h-41z"],
    wheels: [84, 246],
  },
  suv: {
    body: "M18 102c0-12 6-20 22-22l32-5 26-36c4-6 10-9 18-9h134c10 0 16 4 20 12l16 34c12 3 18 10 18 22v8c0 4-3 6-7 6H25c-4 0-7-2-7-6z",
    glass: ["M86 74l22-30c3-4 7-6 13-6h48v36z", "M177 38h52v36h-52z", "M237 38h4c6 0 9 3 11 7l13 29h-28z"],
    wheels: [84, 248],
  },
  pickup: {
    body: "M18 102c0-12 6-20 22-22l36-6 26-32c5-6 11-9 19-9h62c8 0 12 4 12 12v29h108c3 0 5 2 5 5v31c0 4-3 6-7 6H25c-4 0-7-2-7-6z",
    glass: ["M90 74l22-28c3-4 8-6 13-6h30v34z", "M163 40h22v34h-22z"],
    wheels: [84, 254],
  },
  van: {
    body: "M22 112V52c0-14 10-24 26-24h214c14 0 22 6 26 18l14 36c3 6 4 12 4 18v12c0 4-3 6-7 6H29c-4 0-7-2-7-6z",
    glass: ["M44 40h46v34H44z", "M98 40h46v34H98z", "M152 40h46v34h-46z", "M206 40h50c6 0 10 3 12 8l11 26h-73z"],
    wheels: [78, 250],
  },
};

const TINT: Record<string, { tile: string; body: string; accent: string }> = {
  sedan: { tile: "from-blue-50 to-indigo-100", body: "#1f5fe0", accent: "#0f3a9e" },
  mpv: { tile: "from-sky-50 to-cyan-100", body: "#0e7490", accent: "#155e75" },
  suv: { tile: "from-slate-50 to-slate-200", body: "#334155", accent: "#1e293b" },
  pickup: { tile: "from-amber-50 to-orange-100", body: "#c2410c", accent: "#9a3412" },
  van: { tile: "from-violet-50 to-indigo-100", body: "#4f46e5", accent: "#3730a3" },
};

function shapeKey(type: string | null | undefined) {
  const t = (type ?? "").toLowerCase();
  if (t.includes("van")) return "van";
  if (t.includes("pick")) return "pickup";
  if (t.includes("suv")) return "suv";
  if (t.includes("mpv") || t.includes("family")) return "mpv";
  return "sedan";
}

export function CarArt({
  type,
  imageUrl,
  name,
  className,
  sizes = "(min-width: 768px) 320px, 100vw",
  priority,
}: {
  type: string | null | undefined;
  imageUrl?: string | null;
  name: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const key = shapeKey(type);
  const tint = TINT[key];

  if (imageUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-slate-100", className)}>
        <Image src={imageUrl} alt={name} fill sizes={sizes} className="object-cover" priority={priority} />
      </div>
    );
  }

  const s = SHAPES[key];
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-gradient-to-br", tint.tile, className)}>
      <svg viewBox="0 0 320 150" role="img" aria-label={name} className="w-[82%] max-w-[320px] drop-shadow-[0_10px_14px_rgb(15_23_42/0.18)]">
        <ellipse cx="164" cy="134" rx="138" ry="7" fill="#0f172a" opacity="0.12" />
        <path d={s.body} fill={tint.body} />
        <path d={s.body} fill="url(#shine)" opacity="0.35" />
        {s.glass.map((d) => (
          <path key={d} d={d} fill="#dbeafe" opacity="0.92" />
        ))}
        {s.wheels.map((x) => (
          <g key={x}>
            <circle cx={x} cy={112} r={22} fill="#0f172a" />
            <circle cx={x} cy={112} r={11} fill="#cbd5e1" />
            <circle cx={x} cy={112} r={4} fill={tint.accent} />
          </g>
        ))}
        <rect x="292" y="84" width="10" height="6" rx="3" fill="#fde68a" />
        <rect x="18" y="86" width="8" height="6" rx="3" fill="#fca5a5" />
        <defs>
          <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
