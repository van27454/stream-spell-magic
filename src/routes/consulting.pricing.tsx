import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/pricing")({
  head: () => seo("Consultation Pricing", "Ask Streamspell for the currency, price and inclusions of spells, palm readings and future readings."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Pricing" title="Know the details before you book">Prices are confirmed directly before you decide whether to proceed.</Hero>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display text-2xl font-bold">Ask for a clear price</h2>
        <p className="mt-3 text-muted-foreground">The previously shared range of 5–500 has no confirmed currency, unit or inclusions, so it cannot be shown as a usable price. Ask us for the full price, what it includes and any additional costs before booking.</p>
        <Link to="/consulting/request" className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Ask about pricing</Link>
      </section>
    </ConsultLayout>
  ),
});
