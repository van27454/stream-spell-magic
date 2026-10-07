import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/case-studies")({
  head: () => seo("Case Studies", "Streamspell shares consultation stories only with permission and accurate details."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Case studies" title="Stories shared with care">Completed consultations appear here only after the details and permission to publish are confirmed.</Hero>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display text-2xl font-bold">No client stories published yet</h2>
        <p className="mt-3 text-muted-foreground">No completed projects have been supplied with approved wording, so there are no client stories to publish yet. We will not invent experiences, identify clients without permission or promise outcomes.</p>
        <Link to="/consulting/request" className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Ask a question</Link>
      </section>
    </ConsultLayout>
  ),
});
