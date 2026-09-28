import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";
import { SITE } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact Streamspell", "Get in touch with Streamspell about readings, rituals, membership or gift sessions."),
  component: Contact,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  message: z.string().trim().min(10, "Please write at least a few words").max(2000),
});

function Contact() {
  const [f, setF] = useState({ name: "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]))); return; }
    setErr({});
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Message from " + r.data.name)}&body=${encodeURIComponent(r.data.message)}`;
  };
  return (
    <SiteLayout>
      <PageHero eyebrow="Contact" title="Write to us">We read every message personally and reply within one working day. <br /><a href={`mailto:${SITE.email}`} className="text-gold-soft hover:underline">{SITE.email}</a></PageHero>
      <form onSubmit={submit} noValidate className="glass mx-auto max-w-xl space-y-5 p-8">
        <label className="block text-sm">Your name<input className="input-mystic mt-1.5" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{err["name"] && <p className="mt-1 text-xs text-destructive">{err["name"]}</p>}</label>
        <label className="block text-sm">Message<textarea rows={6} className="input-mystic mt-1.5" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />{err["message"] && <p className="mt-1 text-xs text-destructive">{err["message"]}</p>}</label>
        <button className="btn-gold w-full">Send message</button>
      </form>
    </SiteLayout>
  );
}
