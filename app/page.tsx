"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Fraunces } from "next/font/google";
import { Banknote, FileScan, Home, Play, ShieldAlert, X, type LucideIcon } from "lucide-react";

const display = Fraunces({ subsets: ["latin"], weight: ["500", "600"] });

// Demo video: put the file at public/demo/dike-demo.mp4,
// or paste a YouTube/Vimeo EMBED link (https://www.youtube.com/embed/<id>) here.
const DEMO_SRC = "/demo/dike-demo.mp4";

const CREAM = "#F7E5C9"; // matches the edge of public/backgrounds/gavel-warm.jpg

const SITUATIONS: { title: string; body: string; href: string; Icon: LucideIcon }[] = [
  { title: "Police and arrest", body: "What officers can and cannot do at a stop or an arrest.", href: "/workspace?anon=1&start=checkpoint", Icon: ShieldAlert },
  { title: "Landlord and eviction", body: "Quit notice periods, and why forced eviction is illegal.", href: "/workspace?start=tenancy", Icon: Home },
  { title: "Unpaid salary", body: "Earned wages, notice before dismissal, written terms.", href: "/workspace?start=salary", Icon: Banknote },
  { title: "A document you do not understand", body: "Upload a photo of a notice, agreement or letter.", href: "/workspace", Icon: FileScan },
];

const STEPS = [
  { title: "Describe it", body: "Tell Diké what happened in English or Pidgin, or upload a photo of the document." },
  { title: "See the law", body: "You get the Act and section that apply in your state, explained in plain language." },
  { title: "Take action", body: "Follow clear next steps, then send a ready-made case brief to a free legal aid office." },
];

const LAWS = [
  ["Constitution of Nigeria 1999 (as amended), Chapter IV", "Fundamental rights: dignity, liberty, silence and a lawyer."],
  ["Nigeria Police Act 2020 and ACJA 2015", "Arrest rules, next-of-kin notice, and the ban on arrest in place of a relative."],
  ["Lagos State Tenancy Law 2011 and Abuja Recovery of Premises Act", "Quit notice periods and the ban on forced eviction."],
  ["Nigerian Labour Act", "Written terms, notice before dismissal, and protection of earned wages."],
];

function DemoModal({ onClose }: { onClose: () => void }) {
  const [failed, setFailed] = useState(false);
  const embed = /youtube\.com\/embed|player\.vimeo\.com/.test(DEMO_SRC);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Diké demo video"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl rounded-3xl border border-[#D4D4D8] bg-white p-2 shadow-2xl"
      >
        <button type="button" onClick={onClose} aria-label="Close video" className="absolute -top-3 right-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white shadow ring-1 ring-[#D4D4D8] hover:bg-zinc-50">
          <X size={15} />
        </button>
        <div className="aspect-video overflow-hidden rounded-2xl bg-[#18181B]">
          {embed ? (
            <iframe src={DEMO_SRC} title="Diké demo" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="h-full w-full" />
          ) : failed ? (
            <div className="grid h-full place-items-center p-6 text-center text-sm text-zinc-300">Demo video coming soon.</div>
          ) : (
            <video src={DEMO_SRC} controls autoPlay playsInline onError={() => setFailed(true)} className="h-full w-full" />
          )}
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const [demo, setDemo] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 antialiased">
      <header className="absolute inset-x-0 top-0 z-20 px-4 pt-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center gap-4 rounded-full border border-[#D4D4D8] bg-white/75 px-4 py-2.5 backdrop-blur">
          <Link href="/" className="flex items-center gap-2">
            <span className={`${display.className} grid h-8 w-8 place-items-center rounded-xl bg-[#18181B] text-lg leading-none text-white`}>D</span>
            <span className="font-semibold">Diké</span>
          </Link>
          <nav aria-label="Sections" className="ml-6 hidden gap-6 text-sm text-zinc-600 md:flex">
            <a href="#help" className="hover:text-zinc-900">What it helps with</a>
            <a href="#how" className="hover:text-zinc-900">How it works</a>
            <a href="#laws" className="hover:text-zinc-900">Laws covered</a>
          </nav>
          <Link href="/workspace" className="ml-auto rounded-full bg-[#18181B] px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800">
            Open Diké
          </Link>
        </div>
      </header>

      <section
        className="relative flex min-h-[100svh] items-center overflow-hidden"
        style={{
          backgroundColor: CREAM,
          backgroundImage: "url(/backgrounds/gavel-warm.jpg)",
          backgroundRepeat: "no-repeat",
          backgroundSize: "auto 88%",
          backgroundPosition: "right -100px bottom",
        }}
      >
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#F7E5C9] via-[#F7E5C9]/75 to-transparent md:via-[#F7E5C9]/45" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-32 sm:px-8">
          <h1 className={`${display.className} max-w-xl text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl`}>
            Your rights, in words you understand.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-zinc-700">
            Describe what happened in English or Nigerian Pidgin. Diké finds the Nigerian law that applies and tells you what to do next.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/workspace" className="rounded-full bg-[#18181B] px-6 py-3.5 text-sm font-medium text-white shadow-sm hover:bg-zinc-800">
              Get help now
            </Link>
            <button
              type="button"
              onClick={() => setDemo(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#18181B]/20 bg-white/70 px-5 py-3.5 text-sm font-medium backdrop-blur hover:bg-white"
            >
              <Play size={14} fill="currentColor" /> Watch demo
            </button>
          </div>
          <Link
            href="/workspace?anon=1&start=checkpoint"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
          >
            <span aria-hidden>🚨</span> Stopped by police? Read your rights now, no sign-in needed
          </Link>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-24 px-4 py-24 sm:px-8">
        <section id="help" aria-labelledby="help-title">
          <h2 id="help-title" className={`${display.className} max-w-lg text-3xl font-medium tracking-tight sm:text-4xl`}>
            Start from the problem you have.
          </h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SITUATIONS.map(({ title, body, href, Icon }) => (
              <Link key={title} href={href} className="rounded-2xl border border-[#D4D4D8] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-zinc-400">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#18181B] text-white">
                  <Icon size={18} />
                </span>
                <p className="mt-4 font-medium">{title}</p>
                <p className="mt-1 text-sm leading-6 text-zinc-600">{body}</p>
              </Link>
            ))}
          </div>
        </section>

        <section id="how" aria-labelledby="how-title">
          <h2 id="how-title" className={`${display.className} max-w-lg text-3xl font-medium tracking-tight sm:text-4xl`}>
            From confusion to a clear next step.
          </h2>
          <ol className="mt-8 grid divide-y divide-[#D4D4D8] overflow-hidden rounded-3xl border border-[#D4D4D8] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            {STEPS.map((s, i) => (
              <li key={s.title} className="p-6">
                <span className={`${display.className} text-3xl text-zinc-400`}>{i + 1}</span>
                <p className="mt-3 font-medium">{s.title}</p>
                <p className="mt-1 text-sm leading-6 text-zinc-600">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="laws" aria-labelledby="laws-title" className="grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="laws-title" className={`${display.className} text-3xl font-medium tracking-tight sm:text-4xl`}>
              Answers that cite the law.
            </h2>
            <p className="mt-4 max-w-sm leading-7 text-zinc-600">
              Each answer names the Act and section it relies on, taken from a curated set of Nigerian statutes. Diké is built to cite, not to guess.
            </p>
          </div>
          <dl className="divide-y divide-[#D4D4D8] rounded-3xl border border-[#D4D4D8] bg-white">
            {LAWS.map(([act, what]) => (
              <div key={act} className="px-6 py-4">
                <dt className="font-medium">{act}</dt>
                <dd className="mt-0.5 text-sm leading-6 text-zinc-600">{what}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-3xl bg-[#18181B] px-6 py-12 text-center text-white sm:px-12">
          <h2 className={`${display.className} text-3xl font-medium tracking-tight sm:text-4xl`}>Tell Diké what happened.</h2>
          <p className="mx-auto mt-3 max-w-md text-zinc-300">Sign in with your vNIN, or continue anonymously.</p>
          <Link href="/workspace" className="mt-7 inline-block rounded-full bg-white px-6 py-3.5 text-sm font-medium text-zinc-900 hover:bg-zinc-100">
            Open Diké
          </Link>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs leading-5 text-zinc-500 sm:px-8">
        Diké provides legal education and statutory information grounded in Nigerian law. It is not formal legal advice and does not create a lawyer-client relationship. For urgent representation, contact an accredited legal aid organisation.
      </footer>

      {demo && <DemoModal onClose={() => setDemo(false)} />}
    </div>
  );
}