"use client";

import { useState } from "react";
import { Loader2, ShieldCheck, UserRound, X } from "lucide-react";
import type { UserProfile } from "../types/dike";
import { verifyNin } from "../lib/api";
import { digitsOnly } from "../lib/utils";

export const DEMO_NIN = "70123456789";

export default function NinOnboardingModal({
  canClose,
  onVerified,
  onAnonymous,
  onClose,
}: {
  canClose: boolean;
  onVerified: (p: UserProfile) => void;
  onAnonymous: () => void;
  onClose: () => void;
}) {
  const [nin, setNin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (nin.length !== 11) {
      setError("Enter all 11 digits of your vNIN.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      onVerified(await verifyNin(nin));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-labelledby="nin-title" className="relative w-full max-w-md rounded-3xl border border-[#D4D4D8] bg-white p-6 shadow-2xl">
        {canClose && (
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100">
            <X size={16} />
          </button>
        )}
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#18181B] text-white">
          <ShieldCheck size={20} />
        </span>
        <h2 id="nin-title" className="mt-4 text-xl font-semibold tracking-tight">
          Verify with your vNIN
        </h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Your Virtual NIN sets your state so answers match local law. Only a masked version is kept on this device.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-3">
          <input
            value={nin}
            onChange={(e) => setNin(digitsOnly(e.target.value).slice(0, 11))}
            inputMode="numeric"
            autoComplete="off"
            placeholder="11-digit vNIN"
            aria-label="11-digit vNIN"
            className="w-full rounded-xl border border-[#D4D4D8] bg-white px-4 py-3 font-mono text-sm tracking-wider outline-none focus:border-zinc-900"
          />
          <div className="flex items-center justify-between text-xs">
            <button type="button" onClick={() => setNin(DEMO_NIN)} className="font-medium text-zinc-700 underline underline-offset-2">
              Fill Demo NIN ({DEMO_NIN})
            </button>
            <span className="text-zinc-400">{nin.length}/11</span>
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18181B] py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            {busy && <Loader2 size={16} className="animate-spin" />} Verify vNIN
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-zinc-400">
          <span className="h-px flex-1 bg-zinc-200" /> or <span className="h-px flex-1 bg-zinc-200" />
        </div>

        <button
          type="button"
          onClick={onAnonymous}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-zinc-900 py-3 text-sm font-semibold hover:bg-zinc-50"
        >
          <UserRound size={16} /> Continue Anonymously (Skip vNIN)
        </button>
        <p className="mt-2 text-center text-xs text-zinc-500">
          Best for police stops and other sensitive situations. No identity details are attached to your questions.
        </p>
      </div>
    </div>
  );
}