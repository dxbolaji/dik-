"use client";

import { useState } from "react";
import { Check, Copy, Globe, Loader2, Mail, MessageCircle, Phone, X } from "lucide-react";
import type { AnalyzeResponse, LegalAidOrg } from "../types/dike";
import { stateCode, type Dispatch } from "../lib/vault";
import { contactInfo, copyText, digitsOnly } from "../lib/utils";
import { useToast } from "./Toast";

interface Props {
  org: LegalAidOrg;
  data: AnalyzeResponse;
  identity: string;
  isAnonymous: boolean;
  fileName?: string;
  onDispatched: (d: Dispatch) => void;
  onClose: () => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 px-4 py-3 text-sm">
      <dt className="w-28 shrink-0 text-xs text-zinc-500">{label}</dt>
      <dd className="min-w-0 flex-1 leading-6">{children}</dd>
    </div>
  );
}

export default function ProBonoHandoffModal({ org, data, identity, isAnonymous, fileName, onDispatched, onClose }: Props) {
  const [phase, setPhase] = useState<"review" | "sending" | "sent">("review");
  const [callback, setCallback] = useState("");
  const [receipt, setReceipt] = useState<Dispatch | null>(null);
  const { show, node } = useToast();
  const sending = phase === "sending";
  const contact = contactInfo(org.contact);

  function confirm() {
    setPhase("sending");
    const trackingId = `DIKE-${stateCode(data.jurisdiction)}-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    setTimeout(() => {
      const d: Dispatch = { trackingId, orgName: org.name, callback: callback.trim(), at: new Date().toISOString() };
      setReceipt(d);
      setPhase("sent");
      onDispatched(d);
    }, 1000);
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm"
      onClick={() => !sending && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="handoff-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#D4D4D8] bg-white p-6 shadow-2xl"
      >
        {!sending && (
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100">
            <X size={16} />
          </button>
        )}

        {phase !== "sent" ? (
          <>
            <h2 id="handoff-title" className="pr-8 text-xl font-semibold tracking-tight">
              Send your case brief
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              <span className="font-medium text-zinc-900">{org.name}</span>
              <br />
              {org.address} · {org.contact}
            </p>

            <dl className="mt-5 divide-y divide-zinc-200 rounded-2xl border border-[#D4D4D8] bg-zinc-50">
              <Row label="Sent by">{identity}</Row>
              <Row label="Issue">
                {data.issueTitle}{" "}
                <span className="ml-1 rounded-full border border-[#D4D4D8] bg-white px-2 py-0.5 text-xs">{data.jurisdiction}</span>
              </Row>
              <Row label="Laws cited">{data.citations.map((c) => `${c.act}, ${c.section}`).join("; ")}</Row>
              <Row label="Case brief">
                {data.caseBrief.incidentSummary}
                <span className="block text-xs text-zinc-500">
                  Includes parties, deadlines and a {data.caseBrief.evidenceChecklist.length}-item evidence checklist.
                </span>
              </Row>
              <Row label="Document">{fileName ?? "No document attached"}</Row>
            </dl>

            <label className="mt-5 block text-sm font-medium" htmlFor="callback">
              Phone or WhatsApp for a callback <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <input
              id="callback"
              type="tel"
              inputMode="tel"
              value={callback}
              onChange={(e) => setCallback(e.target.value)}
              placeholder="+234 …"
              disabled={sending}
              className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] px-4 py-3 text-sm outline-none focus:border-zinc-900"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              {isAnonymous ? "Your brief goes without your name." : "Only the details listed above are included."}
            </p>

            <div className="mt-6 flex gap-2">
              <button type="button" onClick={onClose} disabled={sending} className="rounded-xl border border-[#D4D4D8] px-4 py-3 text-sm font-medium hover:bg-zinc-50 disabled:opacity-50">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                disabled={sending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#18181B] py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-70"
              >
                {sending && <Loader2 size={16} className="animate-spin" />}
                {sending ? "Sending…" : "Confirm & Dispatch Brief"}
              </button>
            </div>
          </>
        ) : (
          receipt && (
            <div className="text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <Check size={22} />
              </span>
              <h2 id="handoff-title" className="mt-4 text-xl font-semibold tracking-tight">
                Brief dispatched
              </h2>
              <p className="mt-1 text-sm text-zinc-600">{org.name}</p>

              <div className="mx-auto mt-5 max-w-xs rounded-2xl border border-[#D4D4D8] bg-zinc-50 p-4">
                <p className="text-xs text-zinc-500">Case tracking ID</p>
                <button
                  type="button"
                  onClick={async () => show((await copyText(receipt.trackingId)) ? "Copied!" : "Copy failed")}
                  className="mt-1 inline-flex items-center gap-2 font-mono text-lg font-semibold"
                >
                  {receipt.trackingId} <Copy size={14} className="text-zinc-400" />
                </button>
                <p className="mt-3 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                  Dispatched to Intake Desk
                </p>
                {receipt.callback && <p className="mt-3 text-xs text-zinc-500">Callback: {receipt.callback}</p>}
              </div>

              <div className={`mt-5 grid gap-2 ${contact.kind === "phone" ? "grid-cols-2" : "grid-cols-1"}`}>
                <a
                  href={contact.href}
                  {...(contact.kind === "web" ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#D4D4D8] py-3 text-sm font-medium hover:bg-zinc-50"
                >
                  {contact.kind === "phone" ? <Phone size={15} /> : contact.kind === "email" ? <Mail size={15} /> : <Globe size={15} />}
                  {contact.kind === "phone" ? "Call now" : contact.kind === "email" ? "Send email" : "Visit website"}
                </a>
                {contact.kind === "phone" && (
                  <a
                    href={`https://wa.me/${digitsOnly(org.contact)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#D4D4D8] py-3 text-sm font-medium hover:bg-zinc-50"
                  >
                    <MessageCircle size={15} /> WhatsApp
                  </a>
                )}
              </div>
              <p className="mt-4 text-xs text-zinc-500">
                Prototype: dispatch is simulated and saved on this device only. In an emergency, contact the office directly.
              </p>
              <button type="button" onClick={onClose} className="mt-4 w-full rounded-xl bg-[#18181B] py-3 text-sm font-medium text-white hover:bg-zinc-800">
                Done
              </button>
            </div>
          )
        )}
      </div>
      {node}
    </div>
  );
}