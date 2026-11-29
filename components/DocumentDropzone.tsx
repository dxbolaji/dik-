"use client";

import { useRef, useState } from "react";
import { FileImage, UploadCloud } from "lucide-react";
import { SAMPLES, type SampleKind } from "../lib/prompts";

export function SampleButtons({ onSample, disabled }: { onSample: (k: SampleKind) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-zinc-500">Try a sample document</span>
      {(Object.keys(SAMPLES) as SampleKind[]).map((k) => (
        <button
          key={k}
          type="button"
          disabled={disabled}
          onClick={() => onSample(k)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 disabled:opacity-50"
        >
          <FileImage size={13} /> {SAMPLES[k].label}
        </button>
      ))}
    </div>
  );
}

export default function DocumentDropzone({
  onFile,
  onSample,
  disabled,
}: {
  onFile: (f: File) => void;
  onSample: (k: SampleKind) => void;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f && !disabled) onFile(f);
        }}
        className={`flex flex-col items-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          over ? "border-zinc-900 bg-white" : "border-[#D4D4D8] bg-white/60"
        }`}
      >
        <UploadCloud size={28} className="text-zinc-500" />
        <p className="mt-3 text-base font-medium">Drop a photo of your notice, agreement or letter</p>
        <p className="mt-1 max-w-sm text-sm text-zinc-500">
          Diké reads it, flags red flags, and points out what the law requires that is missing.
        </p>
        <button
          type="button"
          disabled={disabled}
          onClick={() => input.current?.click()}
          className="mt-5 rounded-xl bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          Choose image
        </button>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>
      <SampleButtons onSample={onSample} disabled={disabled} />
    </div>
  );
}