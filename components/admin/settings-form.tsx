"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";

import { saveSettings, type FormState } from "@/app/actions/admin";
import { ImageUpload } from "@/components/admin/image-upload";
import { Toggle } from "@/components/admin/toggle";
import { useFormToast } from "@/components/admin/use-form-toast";
import { button, card, input, label, textarea } from "@/components/ui/styles";
import type { PaymentSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SettingsForm({ s }: { s: PaymentSettings }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettings, {});
  useFormToast(state, "Settings saved");

  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <Wallet
          k="gcash"
          title="GCash"
          badge="bg-[#007dfe]"
          s={s}
        />
        <Wallet
          k="maya"
          title="Maya"
          badge="bg-[#0a0a0a]"
          s={s}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
        <div className={cn(card, "space-y-4 p-4")}>
          <p className="font-semibold">Booking rules</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="downpayment_percent" className={label}>Downpayment %</label>
              <input id="downpayment_percent" name="downpayment_percent" type="number" min="1" max="100" step="1" required defaultValue={Number(s.downpayment_percent)} inputMode="numeric" className={input} />
            </div>
            <div>
              <label htmlFor="hold_hours" className={label}>Hold (hours)</label>
              <input id="hold_hours" name="hold_hours" type="number" min="1" max="72" required defaultValue={s.hold_hours} inputMode="numeric" className={input} />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            A new booking holds the car for this many hours. If no proof is uploaded in time, it expires and the dates open up again.
          </p>
          <div>
            <label htmlFor="instructions" className={label}>Payment instructions <span className="font-normal text-slate-400">(shown to customers)</span></label>
            <textarea id="instructions" name="instructions" rows={3} defaultValue={s.instructions ?? ""} className={textarea} placeholder="Send the exact amount and include your booking reference in the message." />
          </div>
        </div>

        <div className={cn(card, "space-y-4 p-4")}>
          <p className="font-semibold">Business</p>
          <div>
            <label htmlFor="business_name" className={label}>Business name</label>
            <input id="business_name" name="business_name" defaultValue={s.business_name} className={input} />
          </div>
          <div>
            <label htmlFor="contact_phone" className={label}>Contact number</label>
            <input id="contact_phone" name="contact_phone" type="tel" defaultValue={s.contact_phone ?? ""} className={input} placeholder="0917 123 4567" />
          </div>
        </div>
      </div>

      <div className="sticky bottom-20 z-10 md:static">
        <button type="submit" disabled={pending} className={button}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
          Save settings
        </button>
      </div>
    </form>
  );
}

function Wallet({ k, title, badge, s }: { k: "gcash" | "maya"; title: string; badge: string; s: PaymentSettings }) {
  return (
    <div className={cn(card, "space-y-4 p-4")}>
      <div className="flex items-center gap-3">
        <span className={cn("grid size-10 place-items-center rounded-xl text-sm font-black text-white", badge)}>{title[0]}</span>
        <div className="flex-1">
          <Toggle name={`${k}_enabled`} defaultChecked={s[`${k}_enabled`]} label={title} hint="Accept payments here" />
        </div>
      </div>
      <div>
        <label htmlFor={`${k}_name`} className={label}>Account name</label>
        <input id={`${k}_name`} name={`${k}_name`} defaultValue={s[`${k}_name`] ?? ""} className={input} placeholder="J*** D*** C." />
      </div>
      <div>
        <label htmlFor={`${k}_number`} className={label}>{title} number</label>
        <input id={`${k}_number`} name={`${k}_number`} type="tel" inputMode="tel" defaultValue={s[`${k}_number`] ?? ""} className={input} placeholder="0917 123 4567" />
      </div>
      <div>
        <p className={label}>QR code <span className="font-normal text-slate-400">(optional)</span></p>
        <ImageUpload name={`${k}_qr_url`} defaultValue={s[`${k}_qr_url`]} folder="qr" label={`Upload ${title} QR`} aspect="aspect-square max-w-56" contain />
      </div>
    </div>
  );
}
