import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/case-studies")({
  head: () => seo("Case Studies", "Streamspell shares consultation stories only with permission and accurate details."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Case studies" title="Stories shared with care">We only publish personal experiences with permission and accurate details.</Hero>
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="font-display text-2xl font-bold">No client stories published yet</h2>
        <p className="mt-3 text-muted-foreground">There are no approved consultation stories to share at this time. We will not present invented experiences or promise outcomes.</p>
        <Link to="/consulting/request" className="mt-6 inline-block rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Ask a question</Link>
      </section>
    </ConsultLayout>
  ),
});
