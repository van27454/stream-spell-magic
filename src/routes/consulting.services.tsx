import { createFileRoute, Link } from "@tanstack/react-router";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/services")({
  head: () => seo("Consultation Services", "Streamspell offers spells, palm readings and future readings for €50 per selected consultation."),
  component: () => (
    <ConsultLayout>
      <Hero eyebrow="Services" title="Spells, palm & future readings">Tell us which kind of consultation you are interested in and what you would like to explore.</Hero>
      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            ["Spells", "Ask about a spell and share the intention you have in mind.", "spell"],
            ["Palm reading", "Ask about a palm reading and what you hope to reflect on.", "palm reading"],
            ["Future reading", "Ask about a future reading and the question you would like to bring.", "future reading"],
          ].map(([title, detail, service]) => (
            <div key={title} className="border-t-2 border-accent pt-5">
              <h2 className="font-display text-2xl font-bold">{title}</h2>
              <p className="mt-3 text-muted-foreground">{detail}</p>
              <p className="mt-5 font-display text-3xl font-bold">€50</p>
              <p className="mt-2 text-sm text-muted-foreground">Includes one selected {service} consultation. Format and timing are agreed before booking.</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-2xl text-sm text-muted-foreground">These services are for personal reflection and belief. No outcome or prediction is guaranteed, and they do not replace professional advice.</p>
      </section>
      <div className="text-center"><Link to="/consulting/request" className="rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Ask about a consultation</Link></div>
    </ConsultLayout>
  ),
});
