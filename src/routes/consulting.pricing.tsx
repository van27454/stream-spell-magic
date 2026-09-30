import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { ConsultLayout, Hero, PLANS } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/pricing")({
  head: () => seo("Inspection Pricing", "Starting prices for concrete site assessments, full investigations and ongoing monitoring."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Pricing" title="Clear starting prices">Every project gets a fixed-fee proposal after the first call.</Hero>
      <section className="mx-auto grid max-w-6xl gap-6 px-5 py-14 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.name} className={`flex flex-col rounded-lg border p-7 ${p.featured ? "border-accent bg-primary text-primary-foreground" : "border-border bg-card"}`}>
            <h2 className="font-display text-xl font-bold">{p.name}</h2>
            <div className="mt-3 font-display text-3xl font-bold">{p.price}</div>
            <p className={`mt-2 text-sm ${p.featured ? "opacity-80" : "text-muted-foreground"}`}>{p.desc}</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm">
              {p.perks.map((k) => <li key={k} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-accent" />{k}</li>)}
            </ul>
            <Link to="/consulting/request" search={{ plan: p.name }} className="mt-6 rounded-md bg-accent px-4 py-2.5 text-center font-semibold text-accent-foreground">Request this</Link>
          </div>
        ))}
      </section>
      <p className="text-center text-sm text-muted-foreground">Prices exclude travel outside the local area and any lab testing beyond the agreed scope.</p>
    </ConsultLayout>
  ),
});
