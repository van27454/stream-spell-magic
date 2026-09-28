import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteLayout, Reveal, Orrery, MoonPhase, Candle } from "@/components/mystic/SiteLayout";
import { SERVICES, SAFETY_NOTICES } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    seo("Spiritual Guidance, Mystical Readings & Rituals", "Streamspell offers mystical readings, love and prosperity rituals, life path and fortune readings, and oracle forecasts for personal reflection and transformation.", {
      jsonLd: { "@context": "https://schema.org", "@type": "Organization", name: "Streamspell", email: "streamspell@pm.me", description: "Spiritual consultations, oracle readings and reflective rituals." },
    }),
  component: Home,
});

function Home() {
  return (
    <SiteLayout>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div>
          <div className="eyebrow">Readings · Rituals · Reflection</div>
          <h1 className="mt-5 text-5xl leading-[1.02] sm:text-7xl">
            Light a candle <br /> for the <em className="text-gold-gradient">life you're becoming</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Personal readings and intention rituals for love, prosperity, fortune and purpose — offered with care, honesty and deep respect for your own judgement.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/book" className="btn-gold">Book a session <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/services" className="btn-ghost">Explore services</Link>
          </div>
        </div>
        <div className="relative mx-auto h-80 w-80 sm:h-[420px] sm:w-[420px]">
          <Orrery className="absolute inset-0" />
          <div className="absolute right-0 top-2 animate-floaty"><MoonPhase className="h-14 w-14" /></div>
          <div className="absolute bottom-2 left-2 scale-75"><Candle /></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <Reveal className="mb-12 text-center">
          <div className="eyebrow">Five paths of practice</div>
          <h2 className="mt-3 text-4xl sm:text-5xl">What would you like clarity on?</h2>
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICES.map((s, i) => (
            <Reveal key={s.slug} delay={i * 90}>
              <Link to="/services/$slug" params={{ slug: s.slug }} className="glass glass-hover group flex h-full flex-col p-6">
                <span className="serif text-4xl text-gold">{s.symbol}</span>
                <span className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{s.kicker}</span>
                <h3 className="mt-1 text-2xl">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{s.summary}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-sm text-gold-soft">Discover <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-3">
        {[
          ["I", "Ask your question", "Choose a path and share what is on your heart. There is no wrong place to begin."],
          ["II", "Meet in stillness", "A private video session with a practitioner who listens first and reads second."],
          ["III", "Carry it with you", "A written summary and, for ritual sessions, a practice to repeat at home."],
        ].map(([n, t, d], i) => (
          <Reveal key={n} delay={i * 120} className="glass p-8">
            <div className="serif text-5xl text-gold/70">{n}</div>
            <h3 className="mt-4 text-2xl">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16">
        <Reveal className="glass relative overflow-hidden p-10 text-center sm:p-14">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet/25 blur-3xl" />
          <div className="eyebrow">The Inner Circle</div>
          <h2 className="mt-3 text-4xl sm:text-5xl">A monthly sanctuary for your practice</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Weekly card pulls, a growing library of rituals, live new-moon circles and a personal reading every month.</p>
          <Link to="/membership" className="btn-gold mt-8">See membership</Link>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-10 text-center">
        <Reveal>
          <div className="eyebrow">Our promise</div>
          <p className="serif mt-4 text-2xl italic text-foreground/90">"{SAFETY_NOTICES[0]} {SAFETY_NOTICES[1]}"</p>
          <Link to="/safety" className="mt-5 inline-block text-sm text-gold-soft hover:underline">Read our Responsible Spiritual Practice commitments →</Link>
        </Reveal>
      </section>
    </SiteLayout>
  );
}
