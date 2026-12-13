import Link from "next/link";
import { Activity, ArrowRight, BellRing, CheckCircle2, Clock3, ShieldCheck, Workflow } from "lucide-react";

const capabilities = [
  { icon: Activity, title: "See what is happening", description: "Bring important events from your website, CRM and connected apps into one clear activity timeline." },
  { icon: BellRing, title: "Catch missed steps", description: "Know when an expected action is delayed, missing or has not produced the outcome your business needs." },
  { icon: ShieldCheck, title: "Understand what went wrong", description: "Investigate workflow activity with the context your team needs to decide what to do next." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
        <Link href="/" aria-label="RelayOS home" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={22} /></span>
          <span><span className="block text-lg font-semibold tracking-tight">RelayOS</span><span className="block text-xs text-relay-muted">by IHEETII Technologies</span></span>
        </Link>
        <Link href="/login" className="inline-flex items-center gap-2 rounded-xl border border-relay-line px-4 py-2.5 text-sm font-semibold transition hover:border-relay-mint hover:text-relay-mint">
          Sign in <ArrowRight size={16} />
        </Link>
      </header>

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 md:px-10 md:pb-28 md:pt-24">
        <div className="pointer-events-none absolute -right-40 top-10 h-[30rem] w-[30rem] rounded-full bg-relay-mint/10 blur-3xl" />
        <div className="relative max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-relay-line bg-relay-panel px-3 py-1.5 text-xs font-medium text-relay-mint"><span className="h-2 w-2 rounded-full bg-relay-mint" /> BUSINESS WORKFLOW INTELLIGENCE</div>
          <h1 className="mt-8 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-7xl">Your workflows should work as hard as your business.</h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-relay-muted md:text-lg">RelayOS helps you see what is happening across your business systems, catch missed or delayed steps, and understand when an important process needs attention.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-relay-mint px-6 py-3.5 text-sm font-semibold text-relay-ink transition hover:brightness-105">Access your workspace <ArrowRight size={17} /></Link>
            <a href="#how-it-works" className="rounded-xl border border-relay-line px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-relay-mint">See how it works</a>
          </div>
          <p className="mt-5 text-xs text-relay-muted">Works alongside the CRM, automation and business tools you already use.</p>
        </div>
      </section>

      <section className="border-y border-relay-line bg-relay-panel/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-3 md:px-10 md:py-16">
          {capabilities.map(({icon: Icon, title, description}) => <article key={title} className="max-w-sm"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#203248] text-relay-mint"><Icon size={21}/></div><h2 className="mt-5 text-lg font-semibold">{title}</h2><p className="mt-3 text-sm leading-7 text-relay-muted">{description}</p></article>)}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-[.9fr_1.1fr] md:px-10 md:py-24">
        <div><div className="text-xs font-semibold uppercase tracking-[.2em] text-relay-mint">HOW IT WORKS</div><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Know the outcome, not just the activity.</h2><p className="mt-5 text-sm leading-7 text-relay-muted">A successful webhook does not always mean a business process finished successfully. RelayOS helps you follow the expected steps and identify when the outcome is missing.</p><Link href="/login" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-relay-mint hover:text-white">Sign in to RelayOS <ArrowRight size={16}/></Link></div>
        <div className="space-y-4">
          {[{n:"01",title:"Connect your tools",desc:"Send events from forms, CRMs, automations and other business apps."},{n:"02",title:"Set the expected outcome",desc:"Choose the next event you expect and how long it should take."},{n:"03",title:"Get visibility when things go wrong",desc:"Review missing steps, delayed activity and incidents in one workspace."}].map(step => <div key={step.n} className="flex gap-5 rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#203248] text-sm font-semibold text-relay-mint">{step.n}</div><div><h3 className="font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-relay-muted">{step.desc}</p></div></div>)}
        </div>
      </section>

      <footer className="border-t border-relay-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-xs text-relay-muted sm:flex-row sm:items-center sm:justify-between md:px-10"><span>RelayOS by IHEETII TECHNOLOGIES LIMITED</span><Link href="/login" className="font-medium text-relay-mint hover:text-white">Sign in to your workspace</Link></div>
      </footer>
    </main>
  );
}
