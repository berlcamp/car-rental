"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/browser";
import { PUBLIC_BUCKET } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

/** Uploads to the public bucket and keeps the URL in a hidden field. */
export function ImageUpload({
  name,
  defaultValue,
  folder,
  label,
  aspect = "aspect-[16/9]",
  contain,
}: {
  name: string;
  defaultValue?: string | null;
  folder: string;
  label: string;
  aspect?: string;
  contain?: boolean;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  async function pick(file: File) {
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB.");
    setBusy(true);
    const supabase = createClient();
    const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${folder}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(PUBLIC_BUCKET).upload(path, file, { contentType: file.type });
    setBusy(false);
    if (error) return toast.error("Upload failed: " + error.message);
    setUrl(supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(path).data.publicUrl);
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
      <div className={cn("relative overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50", aspect)}>
        {url ? (
          <Image src={url} alt={label} fill sizes="400px" className={contain ? "object-contain p-2" : "object-cover"} />
        ) : (
          <button type="button" onClick={() => ref.current?.click()} className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 text-sm font-medium text-slate-500 hover:bg-blue-50/50">
            {busy ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6 text-blue-600" />}
            {busy ? "Uploading…" : label}
          </button>
        )}
        {url && (
          <div className="absolute bottom-2 right-2 flex gap-2">
            <button type="button" onClick={() => ref.current?.click()} className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 text-xs font-semibold text-slate-700 shadow">
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />} Replace
            </button>
            <button type="button" onClick={() => setUrl("")} aria-label="Remove image" className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/95 text-red-600 shadow">
              <Trash2 className="size-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
