import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/pricing")({
  head: () => seo("Consultation Pricing", "Streamspell spells, palm readings and future readings are €50 per selected consultation."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Pricing" title="One clear price">Each selected consultation is €50.</Hero>
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-5 md:grid-cols-3">
          {["Spell", "Palm reading", "Future reading"].map((service) => (
            <article key={service} className="rounded-lg border border-border bg-card p-6">
              <h2 className="font-display text-xl font-bold">{service}</h2>
              <p className="mt-5 font-display text-4xl font-bold">€50</p>
              <p className="mt-4 text-sm text-muted-foreground">Includes one selected {service.toLowerCase()} consultation.</p>
              <Link to="/consulting/request" className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request this service</Link>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-muted-foreground">The consultation format, timing and any other details are agreed before booking. No result is guaranteed.</p>
      </section>
    </ConsultLayout>
  ),
});
