"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { FormState } from "@/app/actions/admin";

/** Toast a server action's outcome once per result. */
export function useFormToast(state: FormState, success = "Saved") {
  const last = useRef<FormState | null>(null);
  useEffect(() => {
    if (state === last.current) return;
    last.current = state;
    if (state.error) toast.error(state.error);
    else if (state.ok) toast.success(success);
  }, [state, success]);
}
