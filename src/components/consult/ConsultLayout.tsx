import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Mail } from "lucide-react";

const NAV = [
  { to: "/consulting/services", label: "Services" },
  { to: "/consulting/process", label: "Process" },
  { to: "/consulting/case-studies", label: "Case Studies" },
  { to: "/consulting/pricing", label: "Pricing" },
] as const;

export function ConsultLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link to="/consulting" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-accent font-display text-sm font-bold text-accent-foreground">S</span>
            <span className="leading-tight">
              <span className="block font-display font-bold">Streamspell</span>
              <span className="block text-[11px] uppercase tracking-widest text-muted-foreground">Spall Consultant</span>
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-5 text-sm">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="text-muted-foreground hover:text-foreground" activeProps={{ className: "font-semibold text-foreground" }}>{n.label}</Link>
            ))}
            <Link to="/consulting/request" className="rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground hover:opacity-90">Request consultation</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-20 border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm">
          <span>© {new Date().getFullYear()} Streamspell — Spall Consultant</span>
          <a href="mailto:streamspell@pm.me" className="inline-flex items-center gap-2 opacity-80 hover:opacity-100"><Mail className="h-4 w-4" /> streamspell@pm.me</a>
          <Link to="/spall" className="opacity-80 hover:opacity-100">Inspector app →</Link>
        </div>
      </footer>
    </div>
  );
}

export function Hero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="border-b border-border bg-card">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="text-xs font-semibold uppercase tracking-widest text-accent">{eyebrow}</div>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        {children && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</p>}
      </div>
    </section>
  );
}

export const CONSULT_SERVICES = [
  { title: "Condition surveys", desc: "Visual inspection, hammer sounding and mapping of spalling, delamination and cracking across slabs, beams, columns and façades." },
  { title: "Cause investigation", desc: "Cover-meter surveys, carbonation depth and chloride sampling to identify why concrete is deteriorating." },
  { title: "Defect register & reporting", desc: "A photographed, located and severity-rated defect register with a clear written report for owners and engineers." },
  { title: "Repair strategy", desc: "Prioritised repair options — patch repair, corrosion protection, waterproofing — with timeframes and budget ranges." },
  { title: "Safety make-safe advice", desc: "Rapid assessment where loose concrete poses a risk to people, with immediate action recommendations." },
  { title: "Monitoring programmes", desc: "Repeat inspections that track defects over time so you can plan maintenance instead of reacting to it." },
];

export const PLANS = [
  { name: "Site Assessment", price: "From $950", desc: "A single-visit visual survey for one structure or area.", perks: ["Up to 1 day on site", "Photo defect register", "Summary report within 5 working days"] },
  { name: "Full Investigation", price: "From $3,800", desc: "Survey plus testing to establish causes and repair options.", perks: ["Condition survey", "Cover, carbonation & chloride testing", "Detailed report with repair strategy", "Review meeting"], featured: true },
  { name: "Ongoing Monitoring", price: "Custom", desc: "Scheduled re-inspections for portfolios and critical assets.", perks: ["Agreed inspection schedule", "Tracked defect history", "Annual condition summary", "Priority response"] },
];
