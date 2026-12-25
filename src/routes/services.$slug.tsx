import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout, PageHero, Reveal } from "@/components/mystic/SiteLayout";
import { SERVICES, RECONCILIATION_SPELL } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const service = SERVICES.find((s) => s.slug === params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) =>
    loaderData
      ? seo(`${loaderData.service.title} Readings & Rituals`, loaderData.service.summary, {
          jsonLd: { "@context": "https://schema.org", "@type": "Service", name: loaderData.service.title, provider: { "@type": "Organization", name: "Streamspell" }, description: loaderData.service.summary },
        })
      : { meta: [{ title: "Not found" }, { name: "robots", content: "noindex" }] },
  notFoundComponent: () => <SiteLayout><PageHero eyebrow="Services" title="This path could not be found"><Link to="/services" className="text-gold-soft underline">See all services</Link></PageHero></SiteLayout>,
  component: ServicePage,
});

function ServicePage() {
  const { service: s } = Route.useLoaderData();
  return (
    <SiteLayout>
      <PageHero eyebrow={s.kicker} title={s.title}>{s.intro}</PageHero>
      <div className="mx-auto max-w-5xl px-5">
        <div className="flex flex-wrap justify-center gap-2">
          {s.themes.map((t) => <span key={t} className="rounded-full border border-border px-4 py-1.5 text-sm text-foreground/80">{t}</span>)}
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {s.offerings.map((o, i) => (
            <Reveal key={o.name} delay={i * 90} className="glass glass-hover flex flex-col p-7">
              <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{o.duration}</div>
              <h2 className="mt-2 text-2xl">{o.name}</h2>
              <p className="mt-3 flex-1 text-sm text-muted-foreground">{o.desc}</p>
              <div className="mt-6 flex items-center justify-between">
                <span className="serif text-3xl text-gold-soft">${o.price}{o.currency === "USD" && <span className="ml-1 text-sm">USD</span>}</span>
                <Link to="/book" search={{ service: `${s.title} — ${o.name}` }} className="btn-gold !px-4 !py-2 text-sm">Book</Link>
              </div>
              {o.name === RECONCILIATION_SPELL.name && <Link to="/coins" search={{ service: RECONCILIATION_SPELL.name }} className="mt-4 text-sm text-gold underline">Pay 50 USDT · receive 50 coins after approval</Link>}
            </Reveal>
          ))}
        </div>
        <p className="mt-12 text-center text-xs text-muted-foreground">Readings are offered for reflection and personal-belief purposes. No result is guaranteed. <Link to="/safety" className="underline">Responsible practice</Link></p>
      </div>
    </SiteLayout>
  );
}
