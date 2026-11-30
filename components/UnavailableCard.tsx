"use client";

import { MapPin, RefreshCw, TriangleAlert } from "lucide-react";
import ContactLink from "./ContactLink";
import type { AnalyzeResponse } from "../types/dike";

const card = "rounded-2xl border border-[#D4D4D8] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/** Shown when the backend returns its fallback. Nothing is saved as a case. */
export default function UnavailableCard({ data, onRetry }: { data: AnalyzeResponse; onRetry: () => void }) {
  return (
    <div className="space-y-4 px-6 pb-6">
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <p className="flex items-center gap-2 font-medium text-amber-900">
          <TriangleAlert size={16} /> Diké couldn&apos;t analyse this right now
        </p>
        <p className="mt-2 max-w-prose text-sm leading-6 text-amber-900">{data.explanation}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          <RefreshCw size={14} /> Try again
        </button>
        <p className="mt-3 text-xs text-amber-800">Nothing was saved to your cases.</p>
      </section>

      {data.legalAid.length > 0 && (
        <section>
          <h3 className="mb-2 px-1 text-sm font-semibold">Free legal help you can contact now</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.legalAid.map((o) => (
              <div key={o.name} className={card}>
                <p className="font-medium">{o.name}</p>
                <p className="text-xs text-zinc-500">{o.focus}</p>
                <ContactLink contact={o.contact} className="mt-3 font-medium" />
                <p className="mt-1 flex items-start gap-2 text-sm text-zinc-600">
                  <MapPin size={14} className="mt-0.5 shrink-0" /> {o.address}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}