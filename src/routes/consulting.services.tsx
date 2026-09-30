import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero, CONSULT_SERVICES } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/services")({
  head: () => seo("Concrete Inspection Services", "Condition surveys, cause investigation, defect registers, repair strategy and monitoring for spalling concrete."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Services" title="Inspection and advice for deteriorating concrete">From a single balcony to a multi-level parking structure.</Hero>
      <section className="mx-auto grid max-w-6xl gap-5 px-5 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {CONSULT_SERVICES.map((s, i) => (
          <div key={s.title} className="rounded-lg border border-border bg-card p-6">
            <div className="font-mono text-sm text-accent">0{i + 1}</div>
            <h2 className="mt-2 font-display text-xl font-bold">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </section>
      <div className="text-center"><Link to="/consulting/request" className="rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request a consultation</Link></div>
    </ConsultLayout>
  ),
});
