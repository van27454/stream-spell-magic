import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout, PageHero, Reveal, Candle, MoonPhase } from "@/components/mystic/SiteLayout";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/inner-circle")({
  head: () => seo("The Inner Circle — Live Moon Circles & Rituals", "The Inner Circle is Streamspell's intimate membership: live new-moon circles, monthly readings and a private ritual library."),
  component: InnerCircle,
});

const PILLARS = [
  ["New-moon circles", "Gather live each new moon to set intentions together in a small, respectful group."],
  ["A reading every month", "Thirty private minutes with a practitioner to check in on your path."],
  ["The ritual library", "Guided practices for love, abundance, release and renewal — updated each season."],
  ["Priority booking", "First access to new sessions and seasonal ceremonies."],
];

function InnerCircle() {
  return (
    <SiteLayout>
      <PageHero eyebrow="The Inner Circle" title="Where practice becomes ritual">A slower, deeper way to walk your path — in good company.</PageHero>
      <div className="mx-auto flex max-w-md items-end justify-center gap-10 pb-12"><Candle /><MoonPhase className="h-24 w-24 animate-floaty" /><Candle /></div>
      <div className="mx-auto grid max-w-5xl gap-5 px-5 sm:grid-cols-2">
        {PILLARS.map(([t, d], i) => (
          <Reveal key={t} delay={i * 90} className="glass p-8"><h2 className="text-2xl">{t}</h2><p className="mt-2 text-sm text-muted-foreground">{d}</p></Reveal>
        ))}
      </div>
      <div className="mt-12 text-center"><Link to="/membership" className="btn-gold">Join the Inner Circle</Link></div>
    </SiteLayout>
  );
}
