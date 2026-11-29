"use client";

import { Banknote, Copy, Home, MapPin, Phone, ShieldAlert, UserX, type LucideIcon } from "lucide-react";
import type { LegalAidOrg } from "../types/dike";
import type { PromptKey } from "../lib/prompts";
import type { CaseRecord } from "../lib/vault";
import { copyText } from "../lib/utils";
import { useToast } from "./Toast";

const card = "rounded-2xl border border-[#D4D4D8] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

function Empty({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return (
    <div className="mx-6 rounded-3xl border border-dashed border-[#D4D4D8] bg-white/60 px-6 py-14 text-center">
      <p className="text-base font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{body}</p>
      <button type="button" onClick={onAction} className="mt-5 rounded-xl bg-[#18181B] px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800">
        {action}
      </button>
    </div>
  );
}

const RIGHTS: { key: PromptKey; title: string; blurb: string; Icon: LucideIcon }[] = [
  { key: "checkpoint", title: "Police stops and checkpoints", blurb: "What officers can and cannot do when they stop you.", Icon: ShieldAlert },
  { key: "police", title: "Arrest in place of a relative", blurb: "Why police cannot arrest you for someone else's offence.", Icon: UserX },
  { key: "tenancy", title: "Landlord eviction", blurb: "Quit notice periods, and why forced eviction is illegal.", Icon: Home },
  { key: "salary", title: "Unpaid salary", blurb: "Earned wages, notice before dismissal, and written terms.", Icon: Banknote },
];

export function RightsView({ onAsk }: { onAsk: (k: PromptKey) => void }) {
  return (
    <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2">
      {RIGHTS.map(({ key, title, blurb, Icon }) => (
        <button key={key} type="button" onClick={() => onAsk(key)} className={`${card} text-left transition-colors hover:border-zinc-400`}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#18181B] text-white">
            <Icon size={18} />
          </span>
          <p className="mt-4 font-medium">{title}</p>
          <p className="mt-1 text-sm leading-6 text-zinc-600">{blurb}</p>
          <p className="mt-4 text-sm font-medium">Ask Diké →</p>
        </button>
      ))}
    </div>
  );
}

export function CasesView({ cases, onOpen, onStart }: { cases: CaseRecord[]; onOpen: (id: string) => void; onStart: () => void }) {
  if (cases.length === 0)
    return <Empty title="No case briefs yet" body="Describe your situation and Diké builds a brief you can hand to a lawyer." action="Describe your situation" onAction={onStart} />;
  return (
    <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2">
      {cases.map((c) => (
        <button key={c.id} type="button" onClick={() => onOpen(c.id)} className={`${card} text-left hover:border-zinc-400`}>
          <p className="text-xs text-zinc-500">
            {c.response.jurisdiction} · {new Date(c.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
          </p>
          <p className="mt-1 font-medium">{c.response.issueTitle}</p>
          <p className="mt-2 line-clamp-2 text-sm text-zinc-600">{c.response.caseBrief.incidentSummary}</p>
          {c.dispatches.length > 0 && (
            <p className="mt-3 inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-800">
              Dispatched · {c.dispatches[c.dispatches.length - 1].trackingId}
            </p>
          )}
        </button>
      ))}
    </div>
  );
}

export function AidView({ cases, onStart }: { cases: CaseRecord[]; onStart: () => void }) {
  const { show, node } = useToast();
  const byName = new Map<string, LegalAidOrg>();
  cases.forEach((c) => c.response.legalAid.forEach((o) => byName.set(o.name, o)));
  const orgs = Array.from(byName.values());

  if (orgs.length === 0)
    return <Empty title="Legal aid matches appear after your first question" body="Diké matches organisations to your state and the type of problem." action="Describe your situation" onAction={onStart} />;

  return (
    <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2">
      {orgs.map((o) => (
        <div key={o.name} className={card}>
          <p className="font-medium">{o.name}</p>
          <p className="text-xs text-zinc-500">{o.focus}</p>
          <p className="mt-3 flex items-center gap-2 text-sm">
            <Phone size={14} /> {o.contact}
          </p>
          <p className="mt-1 flex items-start gap-2 text-sm text-zinc-600">
            <MapPin size={14} className="mt-0.5 shrink-0" /> {o.address}
          </p>
          <button
            type="button"
            onClick={async () => show((await copyText(`${o.name}\n${o.contact}\n${o.address}`)) ? "Copied!" : "Copy failed")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#D4D4D8] px-3 py-2 text-sm font-medium hover:bg-zinc-50"
          >
            <Copy size={13} /> Copy Contact
          </button>
        </div>
      ))}
      {node}
    </div>
  );
}