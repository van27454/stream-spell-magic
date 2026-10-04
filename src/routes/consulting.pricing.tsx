import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/pricing")({
  head: () => seo("Consulting Pricing | Streamspell", "See the indicative range supplied for Streamspell consulting and ask for a project-specific quote."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Pricing" title="Discuss pricing for your project">The indicative range supplied is 5–500. Currency, unit and inclusions have not yet been specified, so this is not a quote.</Hero>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display text-2xl font-bold">Request a project-specific price</h2>
        <p className="mt-3 text-muted-foreground">Tell us about the structure and what you need. The scope and price can then be confirmed directly with you.</p>
        <Link to="/consulting/request" className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request a consultation</Link>
      </section>
    </ConsultLayout>
  ),
});
