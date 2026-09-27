import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, PageHero, Reveal } from "@/components/mystic/SiteLayout";
import { POSTS } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/blog")({
  head: () => seo("Mystical Journal — Rituals, Tarot & Symbolism", "Essays on mystical symbolism, moon rituals, tarot and numerology for personal transformation."),
  component: Blog,
});

function Blog() {
  return (
    <SiteLayout>
      <PageHero eyebrow="Mystical Journal" title="Notes from the candlelight">Essays on ritual, symbolism and the quiet art of reflection.</PageHero>
      <div className="mx-auto grid max-w-5xl gap-6 px-5 md:grid-cols-2">
        {POSTS.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 100} className="glass glass-hover p-8">
            <div className="flex gap-3 text-xs uppercase tracking-[0.2em] text-muted-foreground"><span className="text-gold">{p.tag}</span><span>{p.read}</span></div>
            <h2 className="mt-3 text-3xl leading-tight">{p.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{p.excerpt}</p>
          </Reveal>
        ))}
      </div>
    </SiteLayout>
  );
}
