import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";
import { RECONCILIATION_SPELL } from "@/lib/mystic-content";

export const Route = createFileRoute("/consulting/pricing")({
  head: () => seo("Consultation Pricing", "Streamspell reconciliation spells cost $50 USD; standard spell, palm and future reading consultations cost €50."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Pricing" title="Consultation & spell prices">Standard consultations are €50. The reconciliation spell is $50 USD.</Hero>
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
        <article className="mt-8 border-t border-border pt-6">
          <h2 className="font-display text-xl font-bold">{RECONCILIATION_SPELL.name}</h2>
          <p className="mt-5 font-display text-4xl font-bold">${RECONCILIATION_SPELL.price} {RECONCILIATION_SPELL.currency}</p>
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">{RECONCILIATION_SPELL.desc}</p>
          <Link to="/consulting/request" search={{ service: RECONCILIATION_SPELL.name }} className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request this spell</Link>
          <p className="mt-4 text-sm text-muted-foreground">Pay 50 USDT on TRC-20 for this $50 service. Once the owner verifies and approves your payment, 50 coins are added to your wallet.</p>
          <Link to="/coins" search={{ service: RECONCILIATION_SPELL.name }} className="mt-3 inline-block underline">Pay for reconciliation spell</Link>
        </article>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-muted-foreground">The consultation format, timing and any other details are agreed before booking. No result is guaranteed.</p>
      </section>
    </ConsultLayout>
  ),
});
