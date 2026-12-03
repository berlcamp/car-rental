"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, ImagePlus, Loader2, Send, Smartphone } from "lucide-react";
import { toast } from "sonner";

import { CopyButton } from "@/components/ui/copy-button";
import { button, card, input, label } from "@/components/ui/styles";
import { friendlyError } from "@/lib/errors";
import { createClient } from "@/lib/supabase/browser";
import { PROOF_BUCKET } from "@/lib/supabase/config";
import type { PaymentSettings } from "@/lib/types";
import { cn, peso } from "@/lib/utils";

type Method = "gcash" | "maya";

const BRAND: Record<Method, { name: string; color: string; soft: string; ring: string }> = {
  gcash: { name: "GCash", color: "bg-[#007dfe]", soft: "bg-[#e8f2ff] text-[#0058b3]", ring: "ring-[#007dfe]" },
  maya: { name: "Maya", color: "bg-[#0a0a0a]", soft: "bg-[#e9fbef] text-[#0a7a3b]", ring: "ring-[#00b14f]" },
};

/** Shrink big phone photos before upload so it works on slow mobile data. */
async function shrink(file: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 1_200_000) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file;
  }
}

export function PaymentPanel({
  bookingId,
  reference,
  token,
  amount,
  settings,
  initialMethod,
}: {
  bookingId: string;
  reference: string;
  token: string;
  amount: number;
  settings: PaymentSettings;
  initialMethod?: Method | null;
}) {
  const router = useRouter();
  const methods = (["gcash", "maya"] as Method[]).filter((m) => settings[`${m}_enabled`] && settings[`${m}_number`]);
  const [method, setMethod] = useState<Method>(initialMethod && methods.includes(initialMethod) ? initialMethod : methods[0] ?? "gcash");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [refNo, setRefNo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);

  if (methods.length === 0) {
    return (
      <div className={cn(card, "flex gap-3 p-4 text-sm text-slate-600")}>
        <AlertCircle className="size-5 shrink-0 text-amber-500" />
        <p>Online payment isn&apos;t set up yet. Please contact us to complete your booking — keep your reference <b>{reference}</b>.</p>
      </div>
    );
  }

  const b = BRAND[method];
  const accName = settings[`${method}_name`];
  const accNumber = settings[`${method}_number`] ?? "";
  const qr = settings[`${method}_qr_url`];

  async function submit() {
    if (!file) {
      setError("Please attach a screenshot of your payment.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const blob = await shrink(file);
      const ext = blob.type === "image/jpeg" ? "jpg" : (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${bookingId}/${token}/${Date.now()}.${ext}`;
      const up = await supabase.storage.from(PROOF_BUCKET).upload(path, blob, { contentType: blob.type || file.type, upsert: false });
      if (up.error) throw new Error(up.error.message.includes("row-level") ? "HOLD_EXPIRED" : "PROOF_INVALID");

      const { error: rpcError } = await supabase.rpc("submit_payment", {
        p_reference: reference,
        p_token: token,
        p_method: method,
        p_payment_reference: refNo || null,
        p_proof_path: path,
      });
      if (rpcError) throw new Error(rpcError.message);
      toast.success("Payment submitted! We'll confirm your booking shortly.");
      router.refresh();
    } catch (e) {
      setError(friendlyError(e instanceof Error ? e.message : null));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className={cn(card, "p-4")}>
        <p className="font-semibold text-slate-900">1. Send your downpayment</p>

        {methods.length > 1 && (
          <div role="tablist" aria-label="Payment method" className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
            {methods.map((m) => (
              <button
                key={m}
                role="tab"
                type="button"
                aria-selected={m === method}
                onClick={() => setMethod(m)}
                className={cn(
                  "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200",
                  m === method ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700",
                )}
              >
                <span className={cn("grid size-6 place-items-center rounded-md text-[0.6rem] font-black text-white", BRAND[m].color)}>
                  {m === "gcash" ? "G" : "M"}
                </span>
                {BRAND[m].name}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">Amount to send</p>
              <p className="money text-2xl font-bold text-slate-900">{peso(amount)}</p>
            </div>
            <CopyButton value={String(amount)} label="Copy" />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{b.name} number</p>
              <p className="money truncate text-lg font-bold tracking-wide text-slate-900">{accNumber}</p>
              {accName && <p className="truncate text-xs font-medium text-slate-600">{accName}</p>}
            </div>
            <CopyButton value={accNumber.replace(/\s/g, "")} label="Copy" />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
            <div>
              <p className="text-xs text-slate-500">Put this in the message</p>
              <p className="money font-bold text-slate-900">{reference}</p>
            </div>
            <CopyButton value={reference} label="Copy" />
          </div>
        </div>

        {qr && (
          <div className="mt-4 flex flex-col items-center gap-2">
            <div className={cn("relative size-56 overflow-hidden rounded-2xl bg-white ring-2", b.ring)}>
              <Image src={qr} alt={`${b.name} QR code`} fill sizes="224px" className="object-contain p-2" />
            </div>
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Smartphone className="size-3.5" /> Screenshot this QR and scan it from your {b.name} app
            </p>
          </div>
        )}

        {settings.instructions && <p className="mt-4 whitespace-pre-line text-sm text-slate-600">{settings.instructions}</p>}
      </div>

      <div className={cn(card, "space-y-4 p-4")}>
        <p className="font-semibold text-slate-900">2. Upload proof of payment</p>
        <input
          ref={picker}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (f.size > 10 * 1024 * 1024) {
              setError("That file is over 10 MB. Please use a screenshot instead.");
              return;
            }
            setError(null);
            setFile(f);
            setPreview(f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
          }}
        />
        <button
          type="button"
          onClick={() => picker.current?.click()}
          disabled={busy}
          className={cn(
            "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-4 text-center transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200",
            file ? "border-emerald-300 bg-emerald-50" : "min-h-36 border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/40",
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Selected proof of payment" className="max-h-64 rounded-xl object-contain" />
          ) : (
            <span className={cn("grid size-12 place-items-center rounded-2xl", file ? "bg-emerald-100 text-emerald-700" : "bg-blue-50 text-blue-600")}>
              {file ? <CheckCircle2 className="size-6" /> : <ImagePlus className="size-6" />}
            </span>
          )}
          <span className="text-sm font-semibold text-slate-900">{file ? file.name : "Tap to add screenshot"}</span>
          <span className="text-xs text-slate-500">{file ? "Tap to change" : "JPG, PNG or PDF · up to 10 MB"}</span>
        </button>

        <div>
          <label htmlFor="refno" className={label}>
            {b.name} reference no. <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="refno"
            value={refNo}
            onChange={(e) => setRefNo(e.target.value)}
            inputMode="numeric"
            className={input}
            placeholder="e.g. 1012 345 678901"
          />
        </div>

        {error && (
          <div role="alert" className="flex gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <button type="button" onClick={submit} disabled={busy || !file} className={button}>
          {busy ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
          {busy ? "Submitting…" : "Submit payment"}
        </button>
      </div>
    </div>
  );
}
