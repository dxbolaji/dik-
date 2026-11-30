"use client";

import Link from "next/link";
import { FileScan, FolderKanban, MapPin, Scale, Settings, ShieldAlert, type LucideIcon } from "lucide-react";

export type Mode = "assistant" | "rights" | "cases" | "docs" | "aid";

const ITEMS: { mode: Mode; label: string; Icon: LucideIcon }[] = [
  { mode: "assistant", label: "AI Legal Assistant", Icon: Scale },
  { mode: "rights", label: "Know Your Rights", Icon: ShieldAlert },
  { mode: "cases", label: "Case Builder & Briefs", Icon: FolderKanban },
  { mode: "docs", label: "Legal Document Explainer", Icon: FileScan },
  { mode: "aid", label: "Legal Aid Finder", Icon: MapPin },
];

const vertical =
  "[writing-mode:vertical-rl] rotate-180 font-mono text-[9px] tracking-[0.25em] text-zinc-400 select-none";

export default function IconRail({
  mode,
  onMode,
  onSettings,
}: {
  mode: Mode;
  onMode: (m: Mode) => void;
  onSettings: () => void;
}) {
  return (
    <nav aria-label="Diké sections" className="no-print flex w-[60px] shrink-0 flex-col gap-3">
      <div className="flex flex-[3] flex-col items-center rounded-[28px] border border-[#D4D4D8] bg-[#F1F1F2] p-1.5">
        <div className="flex w-full flex-col items-center gap-1.5 rounded-[20px] bg-[#18181B] py-3 shadow-[0_8px_20px_rgba(0,0,0,0.18)]">
          <Link href="/" title="Diké home" aria-label="Diké home" className="mb-2 font-serif text-xl leading-none text-white">
            D
          </Link>
          {ITEMS.map(({ mode: m, label, Icon }) => {
            const active = m === mode;
            return (
              <button
                key={m}
                type="button"
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                onClick={() => onMode(m)}
                className={`grid h-10 w-10 place-items-center rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                  active ? "bg-white/15 text-white" : "text-zinc-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} strokeWidth={1.75} />
              </button>
            );
          })}
        </div>
        <span className={`mb-4 mt-auto ${vertical}`}>DIKÉ NAV</span>
      </div>

      <div className="flex flex-1 flex-col items-center rounded-[28px] border border-[#D4D4D8] bg-[#F1F1F2] p-1.5">
        <span className={`mt-4 ${vertical}`}>SETTINGS</span>
        <button
          type="button"
          onClick={onSettings}
          title="Profile and jurisdiction"
          aria-label="Profile and jurisdiction"
          className="mt-auto grid h-11 w-full place-items-center rounded-[20px] bg-[#18181B] text-zinc-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900"
        >
          <Settings size={18} strokeWidth={1.75} />
        </button>
      </div>
    </nav>
  );
}