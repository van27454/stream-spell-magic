import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHero, Reveal } from "@/components/mystic/SiteLayout";
import { SERVICES } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/")({
  head: () => seo("Services — Readings & Rituals", "Explore love rituals, prosperity rituals, fortune readings, life path readings and family forecasts with Streamspell."),
  component: Services,
});

function Services() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Services" title="Readings & rituals for every season">Five paths, each offered as a focused reading or a deeper ritual consultation. All sessions are private, by video, with a written summary.</PageHero>
      <div className="mx-auto grid max-w-6xl gap-6 px-5 md:grid-cols-2">
        {SERVICES.map((s, i) => (
          <Reveal key={s.slug} delay={i * 80}>
            <Link to="/services/$slug" params={{ slug: s.slug }} className="glass glass-hover flex h-full gap-6 p-8">
              <span className="serif text-5xl text-gold">{s.symbol}</span>
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{s.kicker}</div>
                <h2 className="mt-1 text-3xl">{s.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
                <p className="mt-4 text-sm text-gold-soft">From ${Math.min(...s.offerings.map((o) => o.price))} · {s.offerings.length} offerings</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </SiteLayout>
  );
}
