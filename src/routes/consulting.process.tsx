import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

const STEPS = [
  ["Initial call", "We discuss the structure, what you've noticed and any safety concerns. Free, around 20 minutes."],
  ["Proposal", "A written scope, timeline and fixed fee so you know exactly what you're getting."],
  ["Site inspection", "Visual survey, sounding and photography, with testing where the scope includes it."],
  ["Analysis", "Every defect is logged, located and rated for severity, risk and likely cause."],
  ["Report & repair plan", "A clear report with prioritised actions, timeframes and budget ranges."],
  ["Follow-up", "We walk you through findings and can support contractors or schedule re-inspections."],
];

export const Route = createFileRoute("/consulting/process")({
  head: () => seo("Our Inspection Process", "How a Streamspell concrete inspection runs: call, proposal, site visit, analysis, report and follow-up."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Process" title="Six clear steps from first call to repair plan" />
      <ol className="mx-auto max-w-3xl space-y-4 px-5 py-14">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="flex gap-5 rounded-lg border border-border bg-card p-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-display font-bold text-primary-foreground">{i + 1}</span>
            <div><h2 className="font-display text-lg font-bold">{t}</h2><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          </li>
        ))}
      </ol>
      <div className="text-center"><Link to="/consulting/request" className="rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Start with a call</Link></div>
    </ConsultLayout>
  ),
});
