"use client";

import { useActionState, useRef, useState } from "react";
import { ChevronDown, Loader2, MapPin, Plus, Save, Trash2 } from "lucide-react";

import { deleteDestination, saveDestination, type FormState } from "@/app/actions/admin";
import { Toggle } from "@/components/admin/toggle";
import { useFormToast } from "@/components/admin/use-form-toast";
import { buttonSm, inputSm, outlineButton } from "@/components/ui/styles";
import type { Destination } from "@/lib/types";
import { cn } from "@/lib/utils";

export function DestinationRow({ d }: { d?: Destination }) {
  const [open, setOpen] = useState(!d);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (p, f) => {
    const r = await saveDestination(p, f);
    if (r.ok && !d) formRef.current?.reset();
    return r;
  }, {});
  const [delState, del, deleting] = useActionState<FormState, FormData>(deleteDestination, {});
  useFormToast(state, d ? "Destination saved" : "Destination added");
  useFormToast(delState, "Destination removed");

  return (
    <li>
      {d && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", d.is_active ? "bg-orange-50 text-orange-600" : "bg-slate-100 text-slate-400")}>
            <MapPin className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className={cn("block truncate font-semibold", !d.is_active && "text-slate-400 line-through")}>{d.name}</span>
            <span className="block truncate text-xs text-slate-500">{d.area || "—"}</span>
          </span>
          <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ring-1", d.min_days > 1 ? "bg-amber-50 text-amber-800 ring-amber-200" : "bg-emerald-50 text-emerald-700 ring-emerald-200")}>
            {d.min_days} {d.min_days === 1 ? "day" : "days"} min
          </span>
          <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", open && "rotate-180")} />
        </button>
      )}
      {open && (
        <div className={cn("space-y-3 px-4 pb-4", d ? "pt-1" : "pt-4")}>
          <form ref={formRef} action={action} className="space-y-3">
            {d && <input type="hidden" name="id" value={d.id} />}
            <div className="grid grid-cols-2 gap-2">
              <label className="col-span-2 block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Name</span>
                <input name="name" required defaultValue={d?.name} placeholder="e.g. Cagayan de Oro" className={inputSm} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Province / region</span>
                <input name="area" defaultValue={d?.area} placeholder="Misamis Oriental" className={inputSm} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Minimum days</span>
                <input name="min_days" type="number" min="1" max="60" required defaultValue={d?.min_days ?? 1} inputMode="numeric" className={inputSm} />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-600">Sort order</span>
                <input name="sort_order" type="number" defaultValue={d?.sort_order ?? 50} inputMode="numeric" className={inputSm} />
              </label>
              <div className="flex items-end">
                <Toggle name="is_active" defaultChecked={d?.is_active ?? true} label="Bookable" />
              </div>
            </div>
            <button type="submit" disabled={pending} className={cn(buttonSm, "w-full")}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : d ? <Save className="size-4" /> : <Plus className="size-4" />}
              {d ? "Save" : "Add destination"}
            </button>
          </form>
          {d && (
            <form
              action={del}
              onSubmit={(e) => {
                if (!confirm(`Remove ${d.name}? Past bookings keep the name.`)) e.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={d.id} />
              <button type="submit" disabled={deleting} className={cn(outlineButton, "w-full text-red-600")}>
                <Trash2 className="size-4" /> Remove
              </button>
            </form>
          )}
        </div>
      )}
    </li>
  );
}
