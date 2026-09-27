import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SiteLayout, PageHero, Reveal } from "@/components/mystic/SiteLayout";
import { TIERS } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/membership")({
  head: () => seo("Membership — Seeker, Initiate & Inner Circle", "Join Streamspell membership for weekly card pulls, a digital ritual library, live moon circles and monthly readings."),
  component: Membership,
});

function Membership() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Membership" title="Choose your circle">Cancel any time. Every tier includes our monthly Oracle Forecast.</PageHero>
      <div className="mx-auto grid max-w-6xl gap-6 px-5 md:grid-cols-3">
        {TIERS.map((t, i) => (
          <Reveal key={t.name} delay={i * 100} className={`glass glass-hover flex flex-col p-8 ${t.featured ? "border-gold/50 shadow-[0_0_60px_-20px_oklch(0.77_0.14_88/0.6)]" : ""}`}>
            {t.featured && <span className="eyebrow mb-3">Most chosen</span>}
            <h2 className="text-3xl">{t.name}</h2>
            <div className="mt-4"><span className="serif text-5xl text-gold-soft">{t.price ? `$${t.price}` : "Free"}</span>{t.price > 0 && <span className="ml-1 text-sm text-muted-foreground">{t.period}</span>}</div>
            <ul className="mt-6 flex-1 space-y-3 text-sm">{t.perks.map((p) => <li key={p} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-gold" />{p}</li>)}</ul>
            <Link to="/contact" className={`${t.featured ? "btn-gold" : "btn-ghost"} mt-8`}>{t.cta}</Link>
          </Reveal>
        ))}
      </div>
    </SiteLayout>
  );
}
