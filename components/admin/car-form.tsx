"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";

import { saveCar, type FormState } from "@/app/actions/admin";
import { ImageUpload } from "@/components/admin/image-upload";
import { Toggle } from "@/components/admin/toggle";
import { useFormToast } from "@/components/admin/use-form-toast";
import { button, card, input, label } from "@/components/ui/styles";
import type { Car, CarType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CarForm({ car, types }: { car?: Car; types: CarType[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCar, {});
  useFormToast(state);

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2 md:items-start">
      {car && <input type="hidden" name="id" value={car.id} />}
      <div className={cn(card, "space-y-4 p-4")}>
        <p className="font-semibold">Photo</p>
        <ImageUpload name="image_url" defaultValue={car?.image_url} folder="cars" label="Add a photo of the car" />
        <p className="text-xs text-slate-500">Landscape photos look best. Without one, a drawing of the body type is shown.</p>
        <Toggle name="is_active" defaultChecked={car?.is_active ?? true} label="Available for booking" hint="Turn off for maintenance or retired units" />
      </div>

      <div className={cn(card, "space-y-4 p-4")}>
        <div>
          <label htmlFor="name" className={label}>Model</label>
          <input id="name" name="name" required defaultValue={car?.name} className={input} placeholder="Toyota Vios" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="car_type_id" className={label}>Type</label>
            <select id="car_type_id" name="car_type_id" required defaultValue={car?.car_type_id ?? types[0]?.id} className={input}>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="daily_rate" className={label}>Daily rate (₱)</label>
            <input id="daily_rate" name="daily_rate" type="number" min="1" step="50" required defaultValue={car?.daily_rate} inputMode="decimal" className={input} />
          </div>
          <div>
            <label htmlFor="year" className={label}>Year</label>
            <input id="year" name="year" type="number" min="1990" max="2100" defaultValue={car?.year ?? ""} inputMode="numeric" className={input} />
          </div>
          <div>
            <label htmlFor="seats" className={label}>Seats</label>
            <input id="seats" name="seats" type="number" min="1" max="30" required defaultValue={car?.seats ?? 5} inputMode="numeric" className={input} />
          </div>
          <div>
            <label htmlFor="transmission" className={label}>Transmission</label>
            <select id="transmission" name="transmission" defaultValue={car?.transmission ?? "automatic"} className={input}>
              <option value="automatic">Automatic</option>
              <option value="manual">Manual</option>
            </select>
          </div>
          <div>
            <label htmlFor="fuel" className={label}>Fuel</label>
            <select id="fuel" name="fuel" defaultValue={car?.fuel ?? "gasoline"} className={input}>
              <option value="gasoline">Gasoline</option>
              <option value="diesel">Diesel</option>
              <option value="hybrid">Hybrid</option>
              <option value="electric">Electric</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="plate_no" className={label}>Plate number <span className="font-normal text-slate-400">(admin only)</span></label>
          <input id="plate_no" name="plate_no" defaultValue={car?.plate_no ?? ""} className={cn(input, "uppercase")} placeholder="ABC 1234" />
        </div>
        <div>
          <label htmlFor="features" className={label}>Features <span className="font-normal text-slate-400">(comma separated)</span></label>
          <input id="features" name="features" defaultValue={car?.features.join(", ")} className={input} placeholder="Air-conditioned, Dashcam, Bluetooth" />
        </div>
        <button type="submit" disabled={pending} className={button}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
          {car ? "Save changes" : "Add car"}
        </button>
      </div>
    </form>
  );
}
