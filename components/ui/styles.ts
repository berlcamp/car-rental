/**
 * Repeated surfaces as class strings, so a <button>, <a> and <label> can wear
 * the same look without a polymorphic wrapper. Banking-app scale: 56px fields
 * and buttons, 24px card radius, one blue for anything pressable.
 */
export const card =
  "rounded-3xl bg-white ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgb(15_23_42/0.04),0_12px_32px_-16px_rgb(15_58_158/0.22)]";

export const button =
  "cta-gradient inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold text-white shadow-lg shadow-blue-900/20 transition-[transform,opacity] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300";

export const buttonSm =
  "cta-gradient inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-md shadow-blue-900/15 transition-[transform,opacity] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300";

export const ghostButton =
  "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200";

export const outlineButton =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:bg-slate-100 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200";

export const dangerButton =
  "inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white shadow-md shadow-red-900/15 transition-[transform,opacity] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200";

export const input =
  "h-14 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/15 disabled:bg-slate-50";

export const inputSm =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[0.95rem] text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";

export const textarea =
  "min-h-24 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";

export const label = "mb-2 block text-sm font-medium text-slate-700";

export const heroIconButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/12 text-white ring-1 ring-white/20 transition-colors hover:bg-white/20 active:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

export const heroPill =
  "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white/12 px-4 text-sm font-medium text-white ring-1 ring-white/20 transition-colors hover:bg-white/20 active:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";
