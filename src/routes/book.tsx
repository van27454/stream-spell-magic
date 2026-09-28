import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { SiteLayout, PageHero, Candle } from "@/components/mystic/SiteLayout";
import { SERVICES, SITE } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/book")({
  validateSearch: (s: Record<string, unknown>): { service?: string } => (typeof s["service"] === "string" ? { service: s["service"] } : {}),
  head: () => seo("Book a Spiritual Consultation", "Book a private mystical reading or ritual consultation by video with Streamspell."),
  component: Book,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(160),
  service: z.string().min(1, "Choose a session"),
  date: z.string().min(1, "Choose a preferred date"),
  question: z.string().trim().max(1000, "Please keep it under 1000 characters"),
  consent: z.literal(true, { errorMap: () => ({ message: "Please confirm you have read our responsible practice notice" }) }),
});

function Book() {
  const { service } = Route.useSearch();
  const all = SERVICES.flatMap((s) => s.offerings.map((o) => `${s.title} — ${o.name}`));
  const [f, setF] = useState({ name: "", email: "", service: service ?? "", date: "", question: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) {
      setErrors(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    const body = `Name: ${r.data.name}\nEmail: ${r.data.email}\nSession: ${r.data.service}\nPreferred date: ${r.data.date}\n\nQuestion:\n${r.data.question}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Booking request — " + r.data.service)}&body=${encodeURIComponent(body)}`;
    toast.success("Your booking request is ready to send from your email app.");
  };
  const Err = ({ k }: { k: string }) => (errors[k] ? <p className="mt-1 text-xs text-destructive">{errors[k]}</p> : null);

  return (
    <SiteLayout>
      <PageHero eyebrow="Book a session" title="Reserve your time in stillness">Tell us what you would like to explore. We confirm every request personally within one day.</PageHero>
      <div className="mx-auto grid max-w-5xl gap-8 px-5 lg:grid-cols-[1fr_280px]">
        <form onSubmit={submit} noValidate className="glass space-y-5 p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm">Your name<input className="input-mystic mt-1.5" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /><Err k="name" /></label>
            <label className="text-sm">Email<input type="email" className="input-mystic mt-1.5" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /><Err k="email" /></label>
          </div>
          <label className="block text-sm">Session<select className="input-mystic mt-1.5" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}><option value="">Choose a session…</option>{all.map((a) => <option key={a}>{a}</option>)}</select><Err k="service" /></label>
          <label className="block text-sm">Preferred date<input type="date" min={new Date().toISOString().slice(0, 10)} className="input-mystic mt-1.5" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /><Err k="date" /></label>
          <label className="block text-sm">What would you like to explore? <span className="text-muted-foreground">(optional)</span><textarea rows={4} className="input-mystic mt-1.5" value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} /><Err k="question" /></label>
          <label className="flex items-start gap-3 text-sm text-muted-foreground"><input type="checkbox" className="mt-1 accent-[var(--gold)]" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />I understand spiritual services are for reflection and personal-belief purposes, no result is guaranteed, and they do not replace professional advice.</label>
          <Err k="consent" />
          <button className="btn-gold w-full">Request booking</button>
        </form>
        <aside className="glass flex flex-col items-center p-8 text-center">
          <Candle className="mt-8" />
          <h2 className="mt-8 text-2xl">Before your session</h2>
          <p className="mt-2 text-sm text-muted-foreground">Find a quiet space, bring one question, and give yourself a few minutes afterwards to reflect.</p>
          <p className="mt-4 text-xs text-muted-foreground">Free rescheduling up to 24 hours before.</p>
        </aside>
      </div>
    </SiteLayout>
  );
}
