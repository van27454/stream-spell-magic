import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";
import { FAQS } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/faq")({
  head: () =>
    seo("Frequently Asked Questions", "Answers about Streamspell readings, rituals, privacy, rescheduling and responsible spiritual practice.", {
      jsonLd: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    }),
  component: Faq,
});

function Faq() {
  return (
    <SiteLayout>
      <PageHero eyebrow="FAQ" title="Questions, answered honestly" />
      <div className="mx-auto max-w-3xl space-y-3 px-5">
        {FAQS.map((f) => (
          <details key={f.q} className="glass group p-6 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer items-center justify-between gap-4 serif text-xl">{f.q}<span className="text-gold transition-transform group-open:rotate-45">+</span></summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </SiteLayout>
  );
}
