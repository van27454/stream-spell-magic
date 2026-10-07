import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

const STEPS = [
  ["Send an enquiry", "Choose spells, palm reading or future reading, and tell us what you would like to explore."],
  ["Confirm the details", "Each selected consultation is €50. The format and timing are agreed with you before booking."],
  ["Decide whether to proceed", "Once the service details are clear, decide whether to arrange your consultation. No result is guaranteed."],
];

export const Route = createFileRoute("/consulting/process")({
  head: () => seo("Consultation Process", "How to enquire about and arrange a €50 Streamspell spell, palm reading or future reading consultation."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Process" title="Start with a conversation" />
      <ol className="mx-auto max-w-3xl space-y-4 px-5 py-14">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="flex gap-5 rounded-lg border border-border bg-card p-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground">{i + 1}</span>
            <div><h2 className="font-display text-lg font-bold">{t}</h2><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          </li>
        ))}
      </ol>
      <div className="text-center"><Link to="/consulting/request" className="rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Send an enquiry</Link></div>
    </ConsultLayout>
  ),
});
