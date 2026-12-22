import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import logo from "@/assets/streamspell-logo.asset.json";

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
            <img src={logo.url} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full" />
            <span className="leading-tight">
              <span className="block font-display font-bold">Streamspell</span>
              <span className="block text-[11px] uppercase tracking-widest text-muted-foreground">Personal consultations</span>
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
          <span>© {new Date().getFullYear()} Streamspell</span>
          <a href="mailto:streamspell@pm.me" className="inline-flex items-center gap-2 opacity-80 hover:opacity-100"><Mail className="h-4 w-4" /> streamspell@pm.me</a>
          <Link to="/spall" className="opacity-80 hover:opacity-100">Spall inspection app →</Link>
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

