"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Info, Loader2, Menu, Paperclip, TriangleAlert, X } from "lucide-react";
import "../../components/print.css";
import type { AnalyzeRequest, AnalyzeResponse, LanguageMode, LegalAidOrg, UserProfile } from "../../types/dike";
import { analyze } from "../../lib/api";
import { USE_MOCK } from "../../lib/mockResponse";
import { PROMPTS, SAMPLES, type PromptKey, type SampleKind } from "../../lib/prompts";
import { toCompressedDataUrl } from "../../lib/utils";
import { KEYS, identityLabel, loadJSON, saveJSON, type Attachment, type CaseRecord, type Dispatch } from "../../lib/vault";
import IconRail, { type Mode } from "../../components/IconRail";
import ContextSidebar, { type CaseFilter } from "../../components/ContextSidebar";
import NinOnboardingModal from "../../components/NinOnboardingModal";
import LegalResponseView from "../../components/LegalResponseView";
import DocumentDropzone, { SampleButtons } from "../../components/DocumentDropzone";
import ProBonoHandoffModal from "../../components/ProBonoHandoffModal";
import UnavailableCard from "../../components/UnavailableCard";
import { AidView, CasesView, RightsView } from "../../components/ModeViews";

const GUEST: UserProfile = { isAuthenticated: false, isAnonymous: true, fullName: "Anonymous Guest", maskedNin: "", state: "Lagos", lga: "" };

const TITLES: Record<Mode, [string, string]> = {
  assistant: ["Legal Assistant", "Describe your situation in English or Pidgin."],
  rights: ["Know Your Rights", "Quick guides for the situations that come up most."],
  cases: ["Case Builder & Briefs", "Every brief Diké has prepared for you."],
  docs: ["Document Explainer", "Upload a notice, agreement or letter and see what it means."],
  aid: ["Legal Aid Finder", "Verified pro-bono help for your state and issue."],
};

const PLACEHOLDER: Record<LanguageMode, string> = {
  en: "Describe what happened, for example: my landlord gave me a 7-day quit notice…",
  pidgin: "Tell us wetin happen, for example: my landlord give me 7 days quit notice…",
};

async function toAttachment(file: Blob, name: string): Promise<Attachment | null> {
  try {
    const dataUrl = await toCompressedDataUrl(file);
    return { name, mimeType: "image/jpeg", base64: dataUrl.split(",")[1] ?? "", dataUrl };
  } catch {
    return null;
  }
}

export default function Page() {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [language, setLanguage] = useState<LanguageMode>("en");
  const [state, setState] = useState("Lagos");
  const [mode, setMode] = useState<Mode>("assistant");
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [filter, setFilter] = useState<CaseFilter>("all");
  const [query, setQuery] = useState("");
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [handoffOrg, setHandoffOrg] = useState<LegalAidOrg | null>(null);
  const [unavailable, setUnavailable] = useState<AnalyzeResponse | null>(null);
  const [slow, setSlow] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const activeCase = cases.find((c) => c.id === activeCaseId) ?? null;

  useEffect(() => {
    const p = loadJSON<UserProfile | null>(KEYS.profile, null);
    setProfile(p);
    setCases(loadJSON<CaseRecord[]>(KEYS.cases, []));
    setLanguage(loadJSON<LanguageMode>(KEYS.language, "en"));
    setState(loadJSON<string>(KEYS.state, p?.state ?? "Lagos"));
    setModalOpen(!p);
    setHydrated(true);
  }, []);

  useEffect(() => { if (hydrated) saveJSON(KEYS.cases, cases); }, [cases, hydrated]);
  useEffect(() => { if (hydrated) saveJSON(KEYS.language, language); }, [language, hydrated]);
  useEffect(() => { if (hydrated) saveJSON(KEYS.state, state); }, [state, hydrated]);

  function saveProfile(p: UserProfile) {
    setProfile(p);
    saveJSON(KEYS.profile, p);
    setState(p.state);
    setModalOpen(false);
  }

  const go = (m: Mode) => { setMode(m); setSidebarOpen(false); };
  const openCase = (id: string) => { setActiveCaseId(id); setMode("assistant"); setSidebarOpen(false); setError(null); setUnavailable(null); };
  const newCase = () => { setActiveCaseId(null); setMode("assistant"); setQuery(""); setAttachment(null); setError(null); setUnavailable(null); setSidebarOpen(false); };

  const lastRun = useRef<{ text: string; att: Attachment | null } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(
    async (text: string, att: Attachment | null) => {
      const q = text.trim() || (att ? "Explain this document and tell me my rights." : "");
      if (!q || loading) return;
      lastRun.current = { text: q, att };
      setMode("assistant");
      setActiveCaseId(null);
      setError(null);
      setUnavailable(null);
      setSlow(false);
      setLoading(true);
      const controller = new AbortController();
      abortRef.current = controller;
      const slowTimer = setTimeout(() => setSlow(true), 12000);
      const req: AnalyzeRequest = {
        query: q,
        language,
        state,
        ...(att?.base64 ? { imageBase64: att.base64, mimeType: att.mimeType } : {}),
      };
      try {
        const { data, fallback } = await analyze(req, controller.signal);
        if (fallback) {
          setUnavailable(data); // not saved as a case
          return;
        }
        const rec: CaseRecord = {
          id: `case_${Date.now()}`,
          createdAt: new Date().toISOString(),
          query: q,
          state,
          language,
          fileName: att?.name,
          thumb: att?.dataUrl && att.dataUrl.length < 450_000 ? att.dataUrl : undefined,
          response: data,
          dispatches: [],
        };
        setCases((prev) => [rec, ...prev]);
        setActiveCaseId(rec.id);
        setQuery("");
        setAttachment(null);
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // user cancelled
        setError(e instanceof Error ? e.message : "Something went wrong.");
      } finally {
        clearTimeout(slowTimer);
        setLoading(false);
        setSlow(false);
      }
    },
    [language, state, loading]
  );

  const retry = () => {
    if (lastRun.current) run(lastRun.current.text, lastRun.current.att);
  };
  const cancel = () => abortRef.current?.abort();

  function deleteCase(id: string) {
    if (!window.confirm("Delete this case and its brief from this device?")) return;
    setCases((prev) => prev.filter((c) => c.id !== id));
    if (id === activeCaseId) setActiveCaseId(null);
  }
  function clearCases() {
    if (!window.confirm("Delete all cases from this device?")) return;
    setCases([]);
    setActiveCaseId(null);
  }

  const launched = useRef(false);
  useEffect(() => {
    if (!hydrated || launched.current) return;
    launched.current = true;
    const params = new URLSearchParams(window.location.search);
    if (params.get("anon") === "1" && !profile) saveProfile({ ...GUEST, state });
    const key = params.get("start");
    if (key && key in PROMPTS) run(PROMPTS[key as PromptKey][language], null);
    if (window.location.search) window.history.replaceState(null, "", "/workspace");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  async function handleFile(file: File, autoRun = false) {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Upload a photo of the document as a JPG or PNG.");
      return;
    }
    const att = await toAttachment(file, file.name);
    if (!att) {
      setError("Diké couldn't read that image. Try a JPG or PNG.");
      return;
    }
    setAttachment(att);
    setMode("assistant");
    setActiveCaseId(null);
    if (autoRun) run(query, att);
  }

  async function loadSample(kind: SampleKind) {
    const s = SAMPLES[kind];
    setError(null);
    let att: Attachment = { name: s.name, mimeType: "image/jpeg", base64: "" };
    try {
      const res = await fetch(s.path);
      if (!res.ok) throw new Error("missing");
      const loaded = await toAttachment(await res.blob(), s.name);
      if (!loaded) throw new Error("unreadable");
      att = loaded;
    } catch {
      if (!USE_MOCK) {
        setError(`Couldn't load ${s.name}. Add it to public/samples/ and try again.`);
        return;
      }
    }
    setAttachment(att);
    setQuery(s.query);
    run(s.query, att);
  }

  function onDispatched(d: Dispatch) {
    setCases((prev) => prev.map((c) => (c.id === activeCaseId ? { ...c, dispatches: [...c.dispatches, d] } : c)));
  }

  const askKey = (k: PromptKey) => run(PROMPTS[k][language], null);
  const shown = profile ?? GUEST;

  if (!hydrated) return <div className="h-[100dvh] bg-[#EAEAEA]" />;

  let body: React.ReactNode;
  if (mode === "rights") body = <RightsView onAsk={askKey} />;
  else if (mode === "cases") body = <CasesView cases={cases} onOpen={openCase} onStart={newCase} />;
  else if (mode === "aid") body = <AidView cases={cases} onStart={newCase} />;
  else if (mode === "docs")
    body = (
      <div className="px-6 pb-6">
        <DocumentDropzone onFile={(f) => handleFile(f, true)} onSample={loadSample} disabled={loading} />
      </div>
    );
  else if (loading)
    body = (
      <div className="space-y-4 px-6 pb-6" aria-live="polite">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-1 text-sm text-zinc-500">
          <span className="flex items-center gap-2">
            <Loader2 size={14} className="animate-spin" />
            {slow ? "Still working. This is taking longer than usual." : `Checking Nigerian law for ${state}…`}
          </span>
          {slow && (
            <button type="button" onClick={cancel} className="rounded-full border border-[#D4D4D8] bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
              Cancel
            </button>
          )}
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-[#D4D4D8] bg-white" />
        ))}
      </div>
    );
  else if (error)
    body = (
      <div role="alert" className="mx-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>Diké couldn&apos;t complete that request. {error} Check your connection and try again.</p>
        <button type="button" onClick={retry} className="shrink-0 rounded-xl bg-red-700 px-3 py-2 text-xs font-medium text-white hover:bg-red-800">
          Try again
        </button>
      </div>
    );
  else if (unavailable) body = <UnavailableCard data={unavailable} onRetry={retry} />;
  else if (activeCase)
    body = (
      <LegalResponseView
        key={activeCase.id}
        data={activeCase.response}
        identity={identityLabel(shown)}
        fileName={activeCase.fileName}
        thumb={activeCase.thumb}
        dispatches={activeCase.dispatches}
        onHandoff={setHandoffOrg}
      />
    );
  else
    body = (
      <div className="mx-auto max-w-xl px-6 pb-6 pt-10 text-center">
        <h2 className="text-3xl font-semibold tracking-tight">What is happening?</h2>
        <p className="mt-2 text-zinc-600">Tell Diké in plain English or Pidgin. You get the laws that apply and clear next steps.</p>
        <div className="mt-6 flex flex-col gap-2">
          {(["tenancy", "police", "salary"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setQuery(PROMPTS[k][language])}
              className="rounded-2xl border border-[#D4D4D8] bg-white px-4 py-3 text-left text-sm leading-6 hover:border-zinc-400"
            >
              {PROMPTS[k][language]}
            </button>
          ))}
        </div>
      </div>
    );

  return (
    <div className="flex h-[100dvh] gap-3 bg-[#EAEAEA] p-3 text-zinc-900 antialiased">
      <IconRail mode={mode} onMode={go} onSettings={() => setModalOpen(true)} />

      <div className={`${sidebarOpen ? "flex" : "hidden"} fixed bottom-3 left-[84px] top-3 z-30 lg:static lg:z-auto lg:flex`}>
        <ContextSidebar
          profile={shown}
          language={language}
          onLanguage={setLanguage}
          state={state}
          onState={setState}
          cases={cases}
          activeCaseId={activeCaseId}
          onOpenCase={openCase}
          onNewCase={newCase}
          onDeleteCase={deleteCase}
          onClearCases={clearCases}
          filter={filter}
          onFilter={setFilter}
          onOpenProfile={() => setModalOpen(true)}
        />
      </div>

      <main
        className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl border border-[#D4D4D8] shadow-sm"
        style={{
          backgroundColor: "#F7E5C9",
          backgroundImage:
            "linear-gradient(to bottom, rgba(250,250,250,0.45) 0%, rgba(250,250,250,0.9) 45%, #FAFAFA 75%), url(/backgrounds/gavel-warm.jpg)",
          backgroundSize: "100% 100%, auto 100%",
          backgroundPosition: "0 0, right top",
          backgroundRepeat: "no-repeat",
        }}
      >
        <header className="no-print flex items-center gap-3 px-6 pb-3 pt-6">
          <button type="button" onClick={() => setSidebarOpen((o) => !o)} aria-label="Toggle sidebar" className="grid h-9 w-9 place-items-center rounded-full border border-[#D4D4D8] bg-white lg:hidden">
            <Menu size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{TITLES[mode][0]}</h1>
            <p className="truncate text-sm text-zinc-500">{TITLES[mode][1]}</p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => run(PROMPTS.checkpoint[language], null)}
            className="shrink-0 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
          >
            <span aria-hidden>🚨</span> <span className="hidden sm:inline">Police Checkpoint / Arrest Rights</span>
            <span className="sm:hidden">Arrest rights</span>
          </button>
        </header>

        <p className="no-print mx-6 mb-4 flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1.5 text-xs text-zinc-600">
          <Info size={13} className="shrink-0" /> Legal information grounded in Nigerian legislation — not formal legal representation.
        </p>
        {USE_MOCK && (
          <p className="no-print mx-6 -mt-2 mb-4 flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
            <TriangleAlert size={13} className="shrink-0" /> Demo mode: these are sample answers, not live legal analysis.
          </p>
        )}

        <div className="flex-1 overflow-y-auto">{body}</div>

        {mode === "assistant" && (
          <div className="no-print space-y-2 border-t border-[#E4E4E7] bg-[#FAFAFA] px-6 py-3">
            <SampleButtons onSample={loadSample} disabled={loading} />
            {attachment && (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D4D4D8] bg-white py-1 pl-3 pr-1.5 text-xs">
                {attachment.name}
                <button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment" className="rounded-full p-1 hover:bg-zinc-100">
                  <X size={12} />
                </button>
              </span>
            )}
            <div className="flex items-end gap-2 rounded-2xl border border-[#D4D4D8] bg-white p-2 shadow-sm">
              <button type="button" onClick={() => fileInput.current?.click()} aria-label="Attach a document photo" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-zinc-500 hover:bg-zinc-100">
                <Paperclip size={18} />
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                  e.target.value = "";
                }}
              />
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    run(query, attachment);
                  }
                }}
                rows={2}
                placeholder={PLACEHOLDER[language]}
                aria-label="Describe your situation"
                className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none"
              />
              <button
                type="button"
                disabled={loading || (!query.trim() && !attachment)}
                onClick={() => run(query, attachment)}
                aria-label="Send"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#18181B] text-white hover:bg-zinc-800 disabled:opacity-40"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowUp size={18} />}
              </button>
            </div>
          </div>
        )}
      </main>

      {modalOpen && (
        <NinOnboardingModal
          canClose={!!profile}
          onVerified={saveProfile}
          onAnonymous={() => saveProfile({ ...GUEST, state })}
          onClose={() => setModalOpen(false)}
        />
      )}

      {handoffOrg && activeCase && (
        <ProBonoHandoffModal
          org={handoffOrg}
          data={activeCase.response}
          identity={identityLabel(shown)}
          isAnonymous={shown.isAnonymous}
          fileName={activeCase.fileName}
          onDispatched={onDispatched}
          onClose={() => setHandoffOrg(null)}
        />
      )}
    </div>
  );
}