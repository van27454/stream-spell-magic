import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { SITE } from "@/lib/mystic-content";

const NAV = [
  { to: "/services", label: "Services" },
  { to: "/oracle", label: "Oracle" },
  { to: "/inner-circle", label: "Inner Circle" },
  { to: "/membership", label: "Membership" },
  { to: "/blog", label: "Journal" },
  { to: "/about", label: "About" },
] as const;

function StarField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0;
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.2, vx: (Math.random() - 0.5) * 0.00006, vy: (Math.random() - 0.5) * 0.00006, t: Math.random() * 6 }));
    const resize = () => { w = c.width = window.innerWidth * devicePixelRatio; h = c.height = window.innerHeight * devicePixelRatio; };
    resize(); window.addEventListener("resize", resize);
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduce) { s.x = (s.x + s.vx + 1) % 1; s.y = (s.y + s.vy + 1) % 1; s.t += 0.02; }
      }
      for (let i = 0; i < stars.length; i++) for (let j = i + 1; j < stars.length; j++) {
        const a = stars[i]!, b = stars[j]!;
        const dx = (a.x - b.x) * w, dy = (a.y - b.y) * h, d = Math.hypot(dx, dy);
        if (d < 130 * devicePixelRatio) { ctx.strokeStyle = `rgba(212,175,55,${0.09 * (1 - d / (130 * devicePixelRatio))})`; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(a.x * w, a.y * h); ctx.lineTo(b.x * w, b.y * h); ctx.stroke(); }
      }
      for (const s of stars) { ctx.fillStyle = `rgba(244,228,161,${0.35 + 0.35 * Math.sin(s.t)})`; ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r * devicePixelRatio, 0, 7); ctx.fill(); }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />;
}

function MouseGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = (e: PointerEvent) => { if (ref.current) ref.current.style.transform = `translate(${e.clientX - 300}px, ${e.clientY - 300}px)`; };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 hidden h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,oklch(0.55_0.25_285/0.12),transparent_65%)] transition-transform duration-300 ease-out md:block" />;
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="none" stroke="var(--gold)" strokeWidth="0.8" />
        <path d="M20 6a10 10 0 1 0 0 20a8 8 0 1 1 0-20Z" fill="var(--gold)" opacity=".9" />
        <circle cx="22" cy="11" r="1" fill="var(--gold-soft)" />
      </svg>
      <span className="serif text-2xl tracking-wide">Streamspell</span>
    </Link>
  );
}

function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem("streamspell-theme");
    const isLight = saved ? saved === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
    setLight(isLight);
    document.documentElement.classList.toggle("mystic-light", isLight);
  }, []);
  const toggle = () => {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("mystic-light", next);
    window.localStorage.setItem("streamspell-theme", next ? "light" : "dark");
  };
  return (
    <button
      onClick={toggle}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      className="grid h-9 w-9 place-items-center rounded-full border border-border/60 text-foreground/75 transition-colors hover:border-gold hover:text-gold-soft"
    >
      {light ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [path]);

  return (
    <div className="mystic relative overflow-x-hidden">
      <StarField />
      <MouseGlow />
      <div aria-hidden className="pointer-events-none fixed -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-violet/10 blur-3xl animate-glowpulse" />
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm lg:flex">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="text-foreground/75 transition-colors hover:text-gold-soft" activeProps={{ className: "text-gold-soft" }}>{n.label}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/account" className="hidden text-sm text-foreground/75 hover:text-gold-soft sm:inline">My sanctuary</Link>
            <Link to="/book" className="btn-gold !px-5 !py-2.5">Book a session</Link>
            <button className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && (
          <nav className="animate-pagein border-t border-border/60 px-5 py-4 lg:hidden">
            {[...NAV, { to: "/account", label: "My sanctuary" } as const, { to: "/contact", label: "Contact" } as const].map((n) => (
              <Link key={n.to} to={n.to} className="block py-2.5 text-lg serif">{n.label}</Link>
            ))}
          </nav>
        )}
      </header>

      <main key={path} className="relative z-10 animate-pagein">{children}</main>

      <footer className="relative z-10 mt-24 border-t border-border/60 bg-night/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">Readings, rituals and reflection for the turning points of life — offered with care, honesty and respect for your own judgement.</p>
            <a href={`mailto:${SITE.email}`} className="mt-4 inline-block text-sm text-gold-soft hover:underline">{SITE.email}</a>
          </div>
          <div className="text-sm">
            <div className="eyebrow mb-3">Explore</div>
            {([["/services", "Services"], ["/practitioners", "Practitioners"], ["/oracle", "Oracle Forecasts"], ["/blog", "Mystical Journal"], ["/faq", "FAQ"], ["/contact", "Contact"]] as const).map(([to, l]) => (
              <Link key={to} to={to} className="block py-1 text-muted-foreground hover:text-foreground">{l}</Link>
            ))}
          </div>
          <div className="text-sm">
            <div className="eyebrow mb-3">Care</div>
            {([["/safety", "Responsible Practice"], ["/privacy", "Privacy Policy"], ["/terms", "Terms of Service"]] as const).map(([to, l]) => (
              <Link key={to} to={to} className="block py-1 text-muted-foreground hover:text-foreground">{l}</Link>
            ))}
          </div>
        </div>
        <p className="border-t border-border/60 px-5 py-6 text-center text-xs text-muted-foreground">
          Spiritual services are offered for entertainment, reflection, cultural and personal-belief purposes. No result is guaranteed. © {new Date().getFullYear()} Streamspell.
        </p>
      </footer>
    </div>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-4xl px-5 pb-12 pt-20 text-center sm:pt-28">
      <div className="eyebrow">{eyebrow}</div>
      <h1 className="mt-4 text-5xl leading-[1.05] sm:text-6xl">{title}</h1>
      {children && <div className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{children}</div>}
    </section>
  );
}

export function MoonPhase({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_35%,var(--gold-soft),var(--gold)_60%,oklch(0.5_0.1_75))] shadow-[0_0_80px_-10px_oklch(0.77_0.14_88/0.6)] ${className}`} aria-hidden>
      <div className="absolute inset-0 rounded-full bg-background/95 animate-moonphase" />
    </div>
  );
}

export function Candle({ className = "" }: { className?: string }) {
  return (
    <div className={`relative flex flex-col items-center ${className}`} aria-hidden>
      <div className="absolute -top-10 h-20 w-20 rounded-full bg-gold/25 blur-2xl animate-glowpulse" />
      <div className="h-7 w-3.5 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] bg-[linear-gradient(to_top,var(--gold),var(--gold-soft),oklch(0.99_0.02_95))] animate-flicker" />
      <div className="h-1.5 w-px bg-foreground/60" />
      <div className="h-16 w-7 rounded-t-sm bg-[linear-gradient(to_right,oklch(0.85_0.02_90),oklch(0.97_0.01_90),oklch(0.8_0.02_90))]" />
    </div>
  );
}

export function Orrery({ className = "" }: { className?: string }) {
  return (
    <div className={`[perspective:900px] ${className}`} aria-hidden>
      <div className="absolute inset-0 animate-spinY">
        {[0, 60, 120].map((r) => (
          <div key={r} className="absolute inset-0 rounded-full border border-gold/40" style={{ transform: `rotateY(${r}deg)` }} />
        ))}
        <div className="absolute inset-0 rounded-full border border-violet/50" style={{ transform: "rotateX(90deg)" }} />
      </div>
      <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--gold-soft),var(--gold)_55%,oklch(0.45_0.1_70))] shadow-[0_0_60px_oklch(0.77_0.14_88/0.5)]" />
    </div>
  );
}
