import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ConsultLayout, CONSULT_SERVICES } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/")({
  head: () => seo("Concrete Spalling Consultants", "Streamspell Spall Consultant inspects, investigates and plans repairs for spalling and deteriorating concrete structures."),
  component: Home,
});

function Home() {
  return (
    <ConsultLayout>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="text-xs font-semibold uppercase tracking-widest text-accent">Concrete condition consulting</div>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">Find the cause of spalling concrete — and fix it once.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">We survey parking garages, balconies, bridges and façades, explain why the concrete is failing, and give you a clear, prioritised repair plan.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/consulting/request" className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request a consultation <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/consulting/services" className="rounded-md border border-border px-5 py-3 font-semibold hover:bg-muted">Our services</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-bold">What we do</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CONSULT_SERVICES.slice(0, 3).map((s) => (
            <div key={s.title} className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-display text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["Process", "/consulting/process", "How an engagement runs, step by step."], ["Case studies", "/consulting/case-studies", "Example projects and what we found."], ["Pricing", "/consulting/pricing", "Clear starting prices for each engagement."]].map(([t, to, d]) => (
            <Link key={to} to={to as "/consulting/process"} className="group rounded-lg bg-primary p-6 text-primary-foreground">
              <h3 className="font-display text-xl font-bold">{t}</h3>
              <p className="mt-1 text-sm opacity-80">{d}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">View <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>
    </ConsultLayout>
  );
}
