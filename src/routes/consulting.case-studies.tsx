import { createFileRoute } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

const CASES = [
  { title: "Multi-level parking garage", type: "Parking garage", problem: "Spalling to deck soffits and column heads, with rust staining after years of de-icing salt exposure.", work: "Condition survey, chloride sampling and a full defect register of every affected area.", outcome: "Repairs phased by risk: immediate removal of loose concrete over walkways, then patch repair and waterproofing of the top deck." },
  { title: "Residential balconies", type: "Balcony", problem: "Cracking and spalling along balcony edges, with exposed reinforcement in places.", work: "Unit-by-unit inspection, cover-meter survey and carbonation testing.", outcome: "Low cover identified as the root cause; a repair and protective coating plan grouped balconies by severity." },
  { title: "Pedestrian bridge", type: "Bridge", problem: "Delamination and water ingress at deck joints.", work: "Sounding survey, joint inspection and photographic mapping.", outcome: "Joint replacement and targeted concrete repair, with a two-year monitoring schedule." },
];

export const Route = createFileRoute("/consulting/case-studies")({
  head: () => seo("Concrete Repair Case Studies", "Example spalling inspection projects: parking garages, balconies and bridges, and how each was resolved."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Case studies" title="Example projects">These examples show the kinds of structures we work on and how an engagement typically unfolds.</Hero>
      <section className="mx-auto max-w-6xl space-y-6 px-5 py-14">
        {CASES.map((c) => (
          <article key={c.title} className="rounded-lg border border-border bg-card p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold">{c.title}</h2>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">Example · {c.type}</span>
            </div>
            <dl className="mt-5 grid gap-5 md:grid-cols-3">
              {([["Problem", c.problem], ["Our work", c.work], ["Outcome", c.outcome]] as const).map(([k, v]) => (
                <div key={k}><dt className="text-xs font-semibold uppercase tracking-widest text-accent">{k}</dt><dd className="mt-1 text-sm text-muted-foreground">{v}</dd></div>
              ))}
            </dl>
          </article>
        ))}
      </section>
    </ConsultLayout>
  ),
});
