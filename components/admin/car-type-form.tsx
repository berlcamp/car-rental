"use client";

import { useActionState, useOptimistic, useRef, useState, useTransition } from "react";
import { Check, ChevronDown, ChevronUp, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { moveCarType, saveCarType, type FormState } from "@/app/actions/admin";
import { useFormToast } from "@/components/admin/use-form-toast";
import { buttonSm, card, inputSm } from "@/components/ui/styles";
import type { CarType } from "@/lib/types";
import { cn } from "@/lib/utils";

const arrow =
  "grid size-9 cursor-pointer place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 disabled:pointer-events-none disabled:opacity-25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200";

/** Car types in display order: rename inline, reorder with arrows, add at the bottom. */
export function CarTypeList({ types, counts }: { types: CarType[]; counts: Record<string, number> }) {
  const [optimistic, swap] = useOptimistic(types, (list: CarType[], { id, dir }: { id: string; dir: "up" | "down" }) => {
    const next = [...list];
    const i = next.findIndex((t) => t.id === id);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= next.length) return list;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  const [, startTransition] = useTransition();

  function move(id: string, dir: "up" | "down") {
    startTransition(async () => {
      swap({ id, dir });
      const r = await moveCarType(id, dir);
      if (r.error) toast.error(r.error);
    });
  }

  return (
    <div className="space-y-2 md:max-w-xl">
      <div className={cn(card, "overflow-hidden")}>
        {optimistic.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-slate-500">No car types yet. Add your first one below.</p>
        ) : (
          <ol className="divide-y divide-slate-100">
            {optimistic.map((t, i) => (
              <CarTypeRow
                key={t.id}
                type={t}
                position={i + 1}
                cars={counts[t.id] ?? 0}
                isFirst={i === 0}
                isLast={i === optimistic.length - 1}
                onMove={(dir) => move(t.id, dir)}
              />
            ))}
          </ol>
        )}
        <NewCarType />
      </div>
      <p className="px-1 text-xs text-slate-500">
        Customers see types in this order. Use the arrows to move one up or down, or tap a name to rename it.
      </p>
    </div>
  );
}

function CarTypeRow({
  type,
  position,
  cars,
  isFirst,
  isLast,
  onMove,
}: {
  type: CarType;
  position: number;
  cars: number;
  isFirst: boolean;
  isLast: boolean;
  onMove: (dir: "up" | "down") => void;
}) {
  const [name, setName] = useState(type.name);
  const [state, action, pending] = useActionState<FormState, FormData>(saveCarType, {});
  useFormToast(state, "Type renamed");
  const dirty = name.trim() !== type.name && name.trim() !== "";

  return (
    <li className="flex items-center gap-2 py-2 pl-3 pr-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700" aria-hidden>
        {position}
      </span>
      <form action={action} className="flex min-w-0 flex-1 items-center gap-2">
        <input type="hidden" name="id" value={type.id} />
        <div className="min-w-0 flex-1">
          <input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setName(type.name)}
            required
            aria-label={`Rename ${type.name}`}
            className="h-9 w-full rounded-lg border border-transparent bg-transparent px-2 font-medium text-slate-900 outline-none transition-[border-color,box-shadow] hover:border-slate-200 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15"
          />
          <p className="px-2 text-xs text-slate-500">{cars === 1 ? "1 car" : `${cars} cars`}</p>
        </div>
        {dirty && (
          <button type="submit" disabled={pending} className={cn(buttonSm, "h-9 px-3")} aria-label="Save name">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          </button>
        )}
      </form>
      <div className="flex shrink-0 flex-col">
        <button type="button" onClick={() => onMove("up")} disabled={isFirst} className={arrow} aria-label={`Move ${type.name} up`}>
          <ChevronUp className="size-5" />
        </button>
        <button type="button" onClick={() => onMove("down")} disabled={isLast} className={arrow} aria-label={`Move ${type.name} down`}>
          <ChevronDown className="size-5" />
        </button>
      </div>
    </li>
  );
}

function NewCarType() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (p, f) => {
    const r = await saveCarType(p, f);
    if (r.ok) formRef.current?.reset();
    return r;
  }, {});
  useFormToast(state, "Type added");
  return (
    <form ref={formRef} action={action} className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-3 py-3">
      <input name="name" required placeholder="Add a type, e.g. Crossover" aria-label="New type name" className={cn(inputSm, "flex-1")} />
      <button type="submit" disabled={pending} className={buttonSm}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
        Add
      </button>
    </form>
  );
}
