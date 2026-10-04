import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/services")({
  head: () => seo("Consulting Services | Streamspell", "Contact Streamspell to discuss the scope of a spall consulting enquiry."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Services" title="Tell us what your project needs">Service details are confirmed for each enquiry rather than assumed from a standard package.</Hero>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display text-2xl font-bold">Start with your concern</h2>
        <p className="mt-3 text-muted-foreground">Describe the structure, its location and what you have noticed. We will discuss whether we can help and agree on any proposed work before proceeding.</p>
      </section>
      <div className="text-center"><Link to="/consulting/request" className="rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Request a consultation</Link></div>
    </ConsultLayout>
  ),
});
