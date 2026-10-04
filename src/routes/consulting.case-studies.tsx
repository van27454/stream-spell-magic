import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/case-studies")({
  head: () => seo("Case Studies | Streamspell", "Verified Streamspell consulting case studies will be published when available."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Case studies" title="Project stories, when verified">We only publish work we can accurately describe.</Hero>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display text-2xl font-bold">No published case studies yet</h2>
        <p className="mt-3 text-muted-foreground">There are no confirmed client projects available to share here. The inspection app contains sample project records, not completed client engagements.</p>
        <Link to="/consulting/request" className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Discuss your project</Link>
      </section>
    </ConsultLayout>
  ),
});
