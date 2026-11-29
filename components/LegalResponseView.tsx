"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, FileText, MapPin, Phone, Printer, TriangleAlert } from "lucide-react";
import type { AnalyzeResponse, LegalAidOrg } from "../types/dike";
import type { Dispatch } from "../lib/vault";
import { copyText } from "../lib/utils";
import { useToast } from "./Toast";

interface Props {
  data: AnalyzeResponse;
  identity: string;
  fileName?: string;
  thumb?: string;
  dispatches: Dispatch[];
  onHandoff: (org: LegalAidOrg) => void;
}

const card = "rounded-2xl border border-[#D4D4D8] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]";
const pill =
  "inline-flex items-center gap-1 rounded-full border border-[#D4D4D8] bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700";
const h3 = "text-sm font-semibold";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-0.5 leading-6">{children}</dd>
    </div>
  );
}

export default function LegalResponseView({ data, identity, fileName, thumb, dispatches, onHandoff }: Props) {
  const [done, setDone] = useState<boolean[]>(() => data.nextSteps.map(() => false));
  const { show, node } = useToast();
  const urgent = data.urgency === "HIGH";
  const today = new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });

  async function copyOrg(o: LegalAidOrg) {
    const ok = await copyText(`${o.name}\n${o.contact}\n${o.address}`);
    show(ok ? "Copied!" : "Copy failed. Select the text instead.");
  }

  return (
    <div className="space-y-4 px-6 pb-6">
      <section className={card}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={pill}>
            <MapPin size={12} /> {data.jurisdiction}
          </span>
          <span className={pill}>{data.category}</span>
          <span className={`${pill} ${urgent ? "border-red-200 bg-red-50 text-red-700" : ""}`}>
            {urgent && <TriangleAlert size={12} />} {data.urgency}
          </span>
        </div>
        <h2 className="mt-3 text-xl font-semibold tracking-tight">{data.issueTitle}</h2>
        {fileName && (
          <p className="mt-3 flex items-center gap-2 text-sm text-zinc-500">
            {thumb && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb} alt="" className="h-10 w-10 rounded-lg border border-[#D4D4D8] object-cover" />
            )}
            <FileText size={14} /> {fileName}
          </p>
        )}
      </section>

      <section>
        <h3 className={`${h3} mb-2 px-1`}>Statutory citations</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.citations.map((c, i) => (
            <div key={i} className={card}>
              <p className="text-xs text-zinc-500">{c.act}</p>
              <p className="mt-1 font-semibold">{c.section}</p>
              <p className="mt-2 text-sm leading-6 text-zinc-700">{c.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={card}>
        <h3 className={h3}>What this means</h3>
        <p className="mt-2 max-w-prose text-[15px] leading-7">{data.explanation}</p>
      </section>

      <section className={card}>
        <h3 className={h3}>Your next steps</h3>
        <ul className="mt-3 space-y-1">
          {data.nextSteps.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                aria-pressed={done[i]}
                onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
                className="flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-zinc-50"
              >
                <span
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                    done[i] ? "border-[#18181B] bg-[#18181B] text-white" : "border-zinc-300 bg-white"
                  }`}
                >
                  {done[i] && <Check size={13} />}
                </span>
                <span className={`text-sm leading-6 ${done[i] ? "text-zinc-400 line-through" : ""}`}>{s}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${card} print-brief`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Case brief</h3>
            <p className="text-xs text-zinc-500">
              {today} · {identity}
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-xl border border-[#D4D4D8] bg-white px-3 py-2 text-sm font-medium hover:bg-zinc-50"
          >
            <Printer size={14} /> Export / Print Case Brief
          </button>
        </div>
        <p className="mt-3 text-sm font-medium">
          {data.issueTitle} ({data.jurisdiction})
        </p>
        <dl className="mt-4 space-y-4 text-sm">
          <Field label="What happened">{data.caseBrief.incidentSummary}</Field>
          <Field label="Who is involved">{data.caseBrief.partiesInvolved}</Field>
          <Field label="Key dates and deadlines">{data.caseBrief.keyDatesOrDeadlines}</Field>
          <Field label="Laws cited">{data.citations.map((c) => `${c.act}, ${c.section}`).join("; ")}</Field>
          <Field label="Evidence checklist">
            <ul className="list-disc space-y-1 pl-5">
              {data.caseBrief.evidenceChecklist.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </Field>
        </dl>
      </section>

      <section>
        <h3 className={`${h3} mb-2 px-1`}>Free legal help near you</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {data.legalAid.map((o) => {
            const sent = dispatches.find((d) => d.orgName === o.name);
            return (
              <div key={o.name} className={`${card} flex flex-col`}>
                <p className="font-medium">{o.name}</p>
                <p className="text-xs text-zinc-500">{o.focus}</p>
                <p className="mt-3 flex items-center gap-2 text-sm">
                  <Phone size={14} className="shrink-0" /> {o.contact}
                </p>
                <p className="mt-1 flex items-start gap-2 text-sm text-zinc-600">
                  <MapPin size={14} className="mt-0.5 shrink-0" /> {o.address}
                </p>
                {sent && (
                  <p className="mt-3 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
                    Dispatched · {sent.trackingId}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => copyOrg(o)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4D4D8] bg-white px-3 py-2 text-sm font-medium hover:bg-zinc-50"
                  >
                    <Copy size={13} /> Copy Contact
                  </button>
                  <button
                    type="button"
                    onClick={() => onHandoff(o)}
                    className="rounded-xl bg-[#18181B] px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
                  >
                    Send Case Brief to Pro-Bono →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <p className="px-1 text-xs leading-5 text-zinc-500">
        Diké provides legal information grounded in Nigerian law. It is not formal legal advice and does not create a
        lawyer-client relationship.
      </p>
      {node}
    </div>
  );
}