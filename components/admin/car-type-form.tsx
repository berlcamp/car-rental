"use client";

import { useActionState, useRef } from "react";
import { Loader2, Plus, Save } from "lucide-react";
import { saveCarType, type FormState } from "@/app/actions/admin";
import { useFormToast } from "@/components/admin/use-form-toast";
import { buttonSm, inputSm } from "@/components/ui/styles";
import type { CarType } from "@/lib/types";

export function CarTypeForm({ type }: { type?: CarType }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (p, f) => {
    const r = await saveCarType(p, f);
    if (r.ok && !type) formRef.current?.reset();
    return r;
  }, {});
  useFormToast(state, type ? "Type saved" : "Type added");
  return (
    <form ref={formRef} action={action} className="flex items-center gap-2 px-4 py-3">
      {type && <input type="hidden" name="id" value={type.id} />}
      <input name="name" defaultValue={type?.name} required placeholder="New type, e.g. Crossover" aria-label="Type name" className={`${inputSm} flex-1`} />
      <input name="sort_order" type="number" defaultValue={type?.sort_order ?? 0} aria-label="Sort order" className={`${inputSm} w-16 text-center`} />
      <button type="submit" disabled={pending} className={buttonSm} aria-label={type ? "Save type" : "Add type"}>
        {pending ? <Loader2 className="size-4 animate-spin" /> : type ? <Save className="size-4" /> : <Plus className="size-4" />}
      </button>
    </form>
  );
}
