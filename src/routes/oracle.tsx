import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero, Reveal, MoonPhase } from "@/components/mystic/SiteLayout";
import { FORECASTS } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";
import { AskOracle } from "@/components/mystic/AskOracle";

export const Route = createFileRoute("/oracle")({
  head: () => seo("Oracle & Tarot Card Readings", "Ask the oracle a question or draw three tarot cards — past, present and the path ahead — with readings written for reflection and personal transformation."),
  component: Oracle,
});

function Oracle() {
  const month = new Date().toLocaleString("en", { month: "long", year: "numeric" });
  return (
    <SiteLayout>
      <PageHero eyebrow={`Oracle Forecast · ${month}`} title="What the month whispers">
        <MoonPhase className="mx-auto mb-6 h-20 w-20" />
        Gentle themes for each sign, written to spark reflection — not to decide for you.
      </PageHero>
      <AskOracle />
      <div className="h-16" />
      <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:grid-cols-2 lg:grid-cols-3">
        {FORECASTS.map((f, i) => (
          <Reveal key={f.sign} delay={(i % 3) * 90} className="glass glass-hover p-7">
            <div className="flex items-center gap-3"><span className="text-3xl text-gold">{f.glyph}</span><h2 className="text-2xl">{f.sign}</h2></div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
          </Reveal>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-2xl px-5 text-center text-xs text-muted-foreground">Forecasts are general and symbolic. Do not use predictions as a substitute for professional financial or betting advice.</p>
    </SiteLayout>
  );
}
