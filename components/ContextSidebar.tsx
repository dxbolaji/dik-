"use client";

import {
  ChevronDown,
  ClipboardList,
  FileText,
  Folder,
  FolderOpen,
  Layers,
  MapPin,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import type { LanguageMode, UserProfile } from "../types/dike";
import { STATES, type CaseRecord } from "../lib/vault";

export type CaseFilter = "all" | "dispatched" | "high";

interface Props {
  profile: UserProfile;
  language: LanguageMode;
  onLanguage: (l: LanguageMode) => void;
  state: string;
  onState: (s: string) => void;
  cases: CaseRecord[];
  activeCaseId: string | null;
  onOpenCase: (id: string) => void;
  onNewCase: () => void;
  onDeleteCase: (id: string) => void;
  onClearCases: () => void;
  filter: CaseFilter;
  onFilter: (f: CaseFilter) => void;
  onOpenProfile: () => void;
}

const label = "px-1 text-xs text-zinc-500";
const badge = "grid h-5 min-w-5 place-items-center rounded-full bg-zinc-200/80 px-1.5 text-[11px] text-zinc-500";

export default function ContextSidebar(p: Props) {
  const dispatched = p.cases.filter((c) => c.dispatches.length > 0);
  const high = p.cases.filter((c) => c.response.urgency === "HIGH");
  const visible = p.filter === "dispatched" ? dispatched : p.filter === "high" ? high : p.cases;
  const nav = [
    { id: "all" as const, text: "Active Cases", Icon: Layers, count: p.cases.length },
    { id: "dispatched" as const, text: "Dispatched", Icon: Send, count: dispatched.length },
    { id: "high" as const, text: "High Urgency", Icon: TriangleAlert, count: high.length },
  ];
  const initials = p.profile.isAnonymous
    ? "?"
    : p.profile.fullName.split(" ").map((w) => w[0]).slice(0, 2).join("");

  return (
    <aside className="no-print flex h-full w-[280px] shrink-0 flex-col gap-4 overflow-y-auto rounded-3xl border border-[#D4D4D8] bg-[#F4F4F5] p-4">
      <button
        type="button"
        onClick={p.onOpenProfile}
        className="flex w-full items-center gap-3 rounded-2xl p-1.5 text-left hover:bg-white/60"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#18181B] text-sm font-medium text-white">
          {initials}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-1 truncate text-sm font-medium">
            {p.profile.isAnonymous ? "Anonymous Guest" : p.profile.fullName}
            <ChevronDown size={14} className="shrink-0 text-zinc-400" />
          </span>
          <span className="flex items-center gap-1 text-xs text-zinc-500">
            {p.profile.isAnonymous ? (
              "Guest mode"
            ) : (
              <>
                <ShieldCheck size={12} className="text-emerald-600" /> vNIN Verified
              </>
            )}
          </span>
        </span>
      </button>

      <div className="space-y-2">
        <p className={label}>Jurisdiction and language</p>
        <label className="flex items-center gap-2 rounded-full border border-[#D4D4D8] bg-white px-3 py-2">
          <MapPin size={14} className="text-zinc-500" />
          <select
            value={p.state}
            onChange={(e) => p.onState(e.target.value)}
            aria-label="State jurisdiction"
            className="w-full bg-transparent text-sm outline-none"
          >
            {STATES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <div role="group" aria-label="Response language" className="grid grid-cols-2 rounded-full bg-zinc-200/80 p-0.5">
          {(["en", "pidgin"] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={p.language === l}
              onClick={() => p.onLanguage(l)}
              className={`rounded-full py-1.5 text-sm transition-colors ${
                p.language === l ? "bg-white font-medium shadow-sm" : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              {l === "en" ? "English" : "Pidgin"}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label="Case filters" className="space-y-1">
        {nav.map(({ id, text, Icon, count }) => (
          <button
            key={id}
            type="button"
            onClick={() => p.onFilter(id)}
            aria-pressed={p.filter === id}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm ${
              p.filter === id
                ? "border border-white bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_14px_rgba(0,0,0,0.05)]"
                : "border border-transparent text-zinc-600 hover:bg-white/60"
            }`}
          >
            <Icon size={16} strokeWidth={1.75} />
            <span className="flex-1 text-left">{text}</span>
            <span className={badge}>{count}</span>
          </button>
        ))}
      </nav>

      <section className="flex min-h-[180px] flex-1 flex-col border-t border-zinc-200 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <p className={label}>Case Evidence Vault</p>
          <div className="flex items-center gap-1">
            {p.cases.length > 0 && (
              <button type="button" onClick={p.onClearCases} className="rounded-full px-2 py-1 text-xs text-zinc-500 hover:bg-white hover:text-red-600">
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={p.onNewCase}
              title="New case"
              aria-label="New case"
              className="grid h-6 w-6 place-items-center rounded-full text-zinc-500 hover:bg-white"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto rounded-2xl border border-zinc-200 bg-white/60 p-2">
          {visible.length === 0 ? (
            <p className="p-2 text-xs leading-5 text-zinc-500">Your cases, documents and briefs will appear here.</p>
          ) : (
            <ul className="space-y-0.5">
              {visible.map((c) => {
                const open = c.id === p.activeCaseId;
                const children = [
                  ...(c.fileName ? [{ key: "file", Icon: FileText, text: c.fileName }] : []),
                  { key: "brief", Icon: ClipboardList, text: "Generated Case Brief" },
                  ...c.dispatches.map((d) => ({ key: d.trackingId, Icon: Send, text: d.trackingId })),
                ];
                return (
                  <li key={c.id}>
                    <div className={`group flex items-center rounded-lg ${open ? "bg-zinc-200/80" : "hover:bg-zinc-200/50"}`}>
                      <button
                        type="button"
                        onClick={() => p.onOpenCase(c.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left text-sm"
                      >
                        {open ? <FolderOpen size={15} className="shrink-0" /> : <Folder size={15} className="shrink-0" />}
                        <span className="flex-1 truncate">{c.response.issueTitle}</span>
                        <span className={badge}>{children.length}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => p.onDeleteCase(c.id)}
                        aria-label="Delete case"
                        title="Delete case"
                        className="mr-1 grid h-6 w-6 shrink-0 place-items-center rounded-md text-zinc-400 hover:bg-white hover:text-red-600 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    {open && (
                      <ul className="ml-4 mt-0.5 space-y-0.5 border-l border-zinc-300 pl-2">
                        {children.map(({ key, Icon, text }) => (
                          <li key={key} className="flex items-center gap-2 px-2 py-1 text-xs text-zinc-600">
                            <Icon size={13} className="shrink-0" />
                            <span className="truncate">{text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </aside>
  );
}