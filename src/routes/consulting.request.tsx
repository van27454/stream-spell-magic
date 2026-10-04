import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { ConsultLayout, Hero } from "@/components/consult/ConsultLayout";
import { STRUCTURES } from "@/lib/store";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/consulting/request")({
  validateSearch: (s: Record<string, unknown>): { plan?: string } => (typeof s["plan"] === "string" ? { plan: s["plan"] } : {}),
  head: () => seo("Request Consultation | Streamspell", "Tell Streamspell about your structure and consulting enquiry."),
  component: Request,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Please enter a valid email").max(160),
  company: z.string().trim().max(120),
  structure: z.string().min(1, "Choose a structure type"),
  plan: z.string().max(60),
  location: z.string().trim().min(2, "Where is the structure?").max(200),
  message: z.string().trim().min(10, "Please describe the issue briefly").max(2000),
});

const inputCls = "mt-1.5 w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring";

function Request() {
  const { plan } = Route.useSearch();
  const [f, setF] = useState({ name: "", email: "", company: "", structure: "", plan: plan ?? "", location: "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]))); return; }
    setErr({});
    const d = r.data;
    const body = `Name: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company}\nStructure: ${d.structure}\nEngagement: ${d.plan}\nLocation: ${d.location}\n\n${d.message}`;
    window.location.href = `mailto:streamspell@pm.me?subject=${encodeURIComponent("Consultation request — " + d.name)}&body=${encodeURIComponent(body)}`;
    toast.success("Your request is ready to send from your email app.");
  };
  const E = ({ k }: { k: string }) => (err[k] ? <p className="mt-1 text-xs text-destructive">{err[k]}</p> : null);

  return (
    <ConsultLayout>
      <Hero eyebrow="Request consultation" title="Tell us about your structure">Describe your concern so we can discuss the right scope with you.</Hero>
      <form onSubmit={submit} noValidate className="mx-auto mt-10 max-w-2xl space-y-5 rounded-lg border border-border bg-card p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">Name<input className={inputCls} value={f.name} onChange={set("name")} /><E k="name" /></label>
          <label className="text-sm font-medium">Email<input type="email" className={inputCls} value={f.email} onChange={set("email")} /><E k="email" /></label>
          <label className="text-sm font-medium">Company <span className="text-muted-foreground">(optional)</span><input className={inputCls} value={f.company} onChange={set("company")} /></label>
          <label className="text-sm font-medium">Structure type<select className={inputCls} value={f.structure} onChange={set("structure")}><option value="">Choose…</option>{STRUCTURES.map((s) => <option key={s}>{s}</option>)}</select><E k="structure" /></label>
        </div>
        <label className="block text-sm font-medium">What would you like to discuss? <span className="text-muted-foreground">(optional)</span><input className={inputCls} value={f.plan} onChange={set("plan")} placeholder="Your preferred scope, if known" /></label>
        <label className="block text-sm font-medium">Location<input className={inputCls} value={f.location} onChange={set("location")} /><E k="location" /></label>
        <label className="block text-sm font-medium">What have you noticed?<textarea rows={5} className={inputCls} value={f.message} onChange={set("message")} /><E k="message" /></label>
        <button className="w-full rounded-md bg-accent px-5 py-3 font-semibold text-accent-foreground">Send request</button>
      </form>
    </ConsultLayout>
  );
}
