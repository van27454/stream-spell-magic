import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ConsultLayout } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/")({
  head: () => seo("Spall Consulting | Streamspell", "Explore Streamspell's spall consulting enquiries, pricing information and project history."),
  component: Home,
});

function Home() {
  return (
    <ConsultLayout>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="text-xs font-semibold uppercase tracking-widest text-accent">Concrete condition consulting</div>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-bold leading-tight tracking-tight sm:text-6xl">Streamspell Spall Consultant</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">Tell us about your concrete concern. We can discuss your project and confirm the scope before any work is agreed.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/consulting/request" className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request a consultation <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/consulting/services" className="rounded-md border border-border px-5 py-3 font-semibold hover:bg-muted">Our services</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl font-bold">Explore consulting</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["Services", "/consulting/services", "Discuss what your project needs."], ["Case studies", "/consulting/case-studies", "Project stories will appear when verified."], ["Pricing", "/consulting/pricing", "See the indicative range and request a quote."]] .map(([t, to, d]) => (
            <Link key={to} to={to as "/consulting/services"} className="group rounded-lg bg-primary p-6 text-primary-foreground">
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
