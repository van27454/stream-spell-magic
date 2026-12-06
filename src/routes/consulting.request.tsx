import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import { RECONCILIATION_SPELL } from "@/lib/mystic-content";

export const Route = createFileRoute("/consulting/request")({
  validateSearch: (s: Record<string, unknown>): { plan?: string; service?: string } => ({
    ...(typeof s["plan"] === "string" ? { plan: s["plan"] } : {}),
    ...(s["service"] === RECONCILIATION_SPELL.name ? { service: RECONCILIATION_SPELL.name } : {}),
  }),
  head: () => seo("Request a Consultation", "Ask Streamspell about a spell, palm reading or future reading consultation."),
  component: Request,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(160),
  service: z.string().min(1, "Choose a service"),
  plan: z.string().max(60),
  message: z.string().trim().min(10, "Please tell us briefly what you would like to explore").max(2000),
});

const inputCls = "mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

function Request() {
  const { plan, service } = Route.useSearch();
  const [f, setF] = useState({ name: "", email: "", service: service ?? "", plan: plan ?? "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]))); return; }
    setErr({});
    const d = r.data;
    const body = `Name: ${d.name}\nEmail: ${d.email}\nService: ${d.service}\nPricing question: ${d.plan}\n\n${d.message}`;
    window.location.href = `mailto:streamspell@pm.me?subject=${encodeURIComponent("Consultation request — " + d.name)}&body=${encodeURIComponent(body)}`;
    toast.success("Your request is ready to send from your email app.");
  };
  const E = ({ k }: { k: string }) => (err[k] ? <p className="mt-1 text-xs text-destructive">{err[k]}</p> : null);

  return (
    <ConsultLayout>
      <Hero eyebrow="Request consultation" title="What would you like to explore?">Ask about spells, palm reading or future readings. We will confirm the format, price and inclusions before you decide.</Hero>
      <form onSubmit={submit} noValidate className="mx-auto mt-10 max-w-2xl space-y-5 rounded-lg border border-border bg-card p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">Name<input className={inputCls} value={f.name} onChange={set("name")} /><E k="name" /></label>
          <label className="text-sm font-medium">Email<input type="email" className={inputCls} value={f.email} onChange={set("email")} /><E k="email" /></label>
          <label className="text-sm font-medium">Service<select className={inputCls} value={f.service} onChange={set("service")}><option value="">Choose…</option>{["Spell", "Palm reading", "Future reading", RECONCILIATION_SPELL.name].map((service) => <option key={service}>{service}</option>)}</select><E k="service" /></label>
        </div>
        {f.service === RECONCILIATION_SPELL.name && <p className="text-sm text-muted-foreground">${RECONCILIATION_SPELL.price} {RECONCILIATION_SPELL.currency} · {RECONCILIATION_SPELL.desc}</p>}
        <label className="block text-sm font-medium">Pricing question <span className="text-muted-foreground">(optional)</span><input className={inputCls} value={f.plan} onChange={set("plan")} placeholder="Ask about currency, price or what is included" /></label>
        <label className="block text-sm font-medium">Your question<textarea rows={5} className={inputCls} value={f.message} onChange={set("message")} /><E k="message" /></label>
        <p className="text-xs text-muted-foreground">Consultations are for personal reflection and belief. No result is guaranteed, and they do not replace professional advice.</p>
        <Button type="submit" className="h-auto w-full bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/90">Send request</Button>
      </form>
    </ConsultLayout>
  );
}
