import type { ReactNode } from "react";
import { SiteLayout, PageHero } from "./SiteLayout";

export function TextPage({ eyebrow, title, intro, sections }: { eyebrow: string; title: string; intro?: ReactNode; sections: [string, ReactNode][] }) {
  return (
    <SiteLayout>
      <PageHero eyebrow={eyebrow} title={title}>{intro}</PageHero>
      <article className="glass mx-auto max-w-3xl space-y-8 p-8 sm:p-12">
        {sections.map(([h, body]) => (
          <section key={h}>
            <h2 className="text-2xl text-gold-soft">{h}</h2>
            <div className="mt-2 space-y-3 text-sm leading-relaxed text-foreground/80">{body}</div>
          </section>
        ))}
      </article>
    </SiteLayout>
  );
}
