"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

import { Sheet } from "@/components/ui/sheet";
import { input } from "@/components/ui/styles";
import { cn, normalize } from "@/lib/utils";

export type PickerOption = {
  id: string;
  title: string;
  subtitle?: string;
  /** Short text on the right, e.g. a price. */
  badge?: string;
  /** Options with the same group sit under one heading; keep them adjacent. */
  group: string;
  /** Extra words the search should match. */
  keywords?: string;
  media?: React.ReactNode;
};

/** A field that opens a searchable, grouped list: for long dropdowns. */
export function SearchPicker({
  id,
  name,
  label,
  placeholder,
  searchPlaceholder,
  options,
  value,
  onChange,
  disabled,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  options: PickerOption[];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const selected = options.find((o) => o.id === value);

  // With a mouse, start in the search box. On a phone the keyboard would hide the list.
  useEffect(() => {
    if (open && window.matchMedia("(pointer: fine)").matches) search.current?.focus();
  }, [open]);

  const words = normalize(query).split(/\s+/).filter(Boolean);
  const matches = options.filter((o) => {
    const text = normalize(`${o.title} ${o.subtitle ?? ""} ${o.group} ${o.keywords ?? ""}`);
    return words.every((w) => text.includes(w));
  });
  const groups = new Map<string, PickerOption[]>();
  for (const o of matches) groups.set(o.group, [...(groups.get(o.group) ?? []), o]);

  function pick(o: PickerOption) {
    onChange(o.id);
    setOpen(false);
  }

  return (
    <>
      <input type="hidden" name={name} value={selected ? value : ""} />
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-label={`${label}: ${selected?.title ?? placeholder}`}
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
        className={cn(input, "flex h-auto min-h-14 cursor-pointer items-center gap-3 py-2 text-left disabled:cursor-not-allowed")}
      >
        {selected?.media}
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate", selected ? "font-semibold" : "text-slate-400")}>{selected?.title ?? placeholder}</span>
          {selected?.subtitle && <span className="block truncate text-xs text-slate-500">{selected.subtitle}</span>}
        </span>
        {selected?.badge && <span className="shrink-0 text-sm font-semibold text-blue-700">{selected.badge}</span>}
        <ChevronDown className="size-5 shrink-0 text-slate-400" />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title={placeholder}>
        {open && (
          <>
            <div className="sticky top-0 z-10 bg-white px-1 pb-3 pt-1">
              <label className="flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/15">
                <Search className="size-5 shrink-0 text-slate-400" />
                <input
                  ref={search}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                    e.preventDefault(); // don't submit the booking form
                    if (words.length && matches[0]) pick(matches[0]);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  autoComplete="off"
                  className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
                />
              </label>
            </div>

            {matches.length === 0 && <p className="px-3 py-8 text-center text-sm text-slate-500">Nothing matches &ldquo;{query}&rdquo;.</p>}
            {[...groups].map(([group, list]) => (
              <div key={group} className="pb-3">
                <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">{group}</p>
                <ul className="space-y-1">
                  {list.map((o) => (
                    <li key={o.id}>
                      <button
                        type="button"
                        aria-pressed={o.id === value}
                        onClick={() => pick(o)}
                        className={cn(
                          "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200",
                          o.id === value ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-slate-50 active:bg-slate-100",
                        )}
                      >
                        {o.media}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-slate-900">{o.title}</span>
                          {o.subtitle && <span className="block truncate text-xs text-slate-500">{o.subtitle}</span>}
                        </span>
                        {o.badge && <span className="shrink-0 text-sm font-semibold text-blue-700">{o.badge}</span>}
                        {o.id === value && <Check className="size-5 shrink-0 text-blue-600" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        )}
      </Sheet>
    </>
  );
}
