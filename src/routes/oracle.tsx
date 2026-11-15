import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero, MoonPhase } from "@/components/mystic/SiteLayout";
import { ZodiacGuide } from "@/components/mystic/ZodiacGuide";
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
      <ZodiacGuide />
      <p className="mx-auto mt-10 max-w-2xl px-5 text-center text-xs text-muted-foreground">Forecasts are general and symbolic. Do not use predictions as a substitute for professional financial or betting advice.</p>
    </SiteLayout>
  );
}
