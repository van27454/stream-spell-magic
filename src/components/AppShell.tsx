import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, FolderKanban, ClipboardList, AlertTriangle, Camera, FileText, BookOpen, Settings, Menu, X, Plus, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSpallWorkspace } from "@/hooks/use-spall-workspace";

const NAV = [
  { to: "/spall", label: "Dashboard", icon: LayoutDashboard },
  { to: "/spall/projects", label: "Projects", icon: FolderKanban },
  { to: "/spall/inspections", label: "Inspections", icon: ClipboardList },
  { to: "/spall/defects", label: "Defects", icon: AlertTriangle },
  { to: "/spall/photos", label: "Photo Analysis", icon: Camera },
  { to: "/spall/readings", label: "Saved readings", icon: FileText },
  { to: "/spall/reports", label: "Reports", icon: FileText },
  { to: "/spall/standards", label: "Standards & Guidance", icon: BookOpen },
  { to: "/spall/settings", label: "Settings", icon: Settings },
] as const;

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent font-display text-sm font-bold text-accent-foreground">S</div>
      <div className="min-w-0 leading-tight">
        <div className="font-display text-base font-bold tracking-tight">Streamspell</div>
        <div className="text-[11px] uppercase tracking-widest text-sidebar-foreground/60">Spall Consultant</div>
      </div>
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map(({ to, label, icon: Icon }) => {
        const active = to === "/spall" ? path === "/spall" || path === "/spall/" : path.startsWith(to);
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${active ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const workspace = useSpallWorkspace();
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar p-4 text-sidebar-foreground lg:flex print:hidden">
        <Brand />
        <div className="mt-8 flex-1"><NavList /></div>
        <a href="mailto:streamspell@pm.me" className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-sidebar-foreground/70 hover:text-sidebar-foreground">
          <Mail className="h-3.5 w-3.5" /> streamspell@pm.me
        </a>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar p-4 text-sidebar-foreground">
            <div className="flex items-center justify-between">
              <Brand />
              <button aria-label="Close menu" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-8 flex-1"><NavList onNavigate={() => setOpen(false)} /></div>
            <a href="mailto:streamspell@pm.me" className="px-3 py-2 text-xs text-sidebar-foreground/70">streamspell@pm.me</a>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b bg-background/90 px-4 py-3 backdrop-blur sm:px-8 print:hidden">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
          <h1 className="truncate font-display text-lg font-bold tracking-tight sm:text-xl lg:col-start-1 lg:col-end-3">{title}</h1>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm"><Link to={workspace.userId ? "/account" : "/auth"}>{workspace.userId ? "Wallet" : "Sign in"}</Link></Button>
            {actions ?? (
              <Link to="/spall/inspections/new" className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent/90">
                <Plus className="h-4 w-4" /> <span className="hidden sm:inline">New Inspection</span>
              </Link>
            )}
          </div>
        </header>
        <main className="px-4 py-6 sm:px-8">
          {workspace.error && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 border border-destructive/40 bg-destructive/5 p-3 text-sm"><span>{workspace.error}</span><Button variant="outline" size="sm" onClick={workspace.retry}>Retry</Button></div>}
          {workspace.ready ? <><p role="status" className="mb-4 text-xs text-muted-foreground print:hidden">{workspace.userId ? workspace.saving ? "Saving inspections…" : workspace.error ? "Changes not saved" : "Inspections saved to your account" : "Guest workspace · Sign in to save inspections and use coins"}</p>{children}</> : !workspace.error && <p role="status" className="py-20 text-center text-sm text-muted-foreground">Loading your inspections…</p>}
        </main>
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border bg-card p-5 ${className}`}>{children}</div>;
}

const sevClass: Record<string, string> = {
  Low: "bg-success/15 text-success",
  Moderate: "bg-warning/20 text-warning-foreground",
  Medium: "bg-warning/20 text-warning-foreground",
  High: "bg-accent/15 text-accent",
  Critical: "bg-destructive text-destructive-foreground",
};

export function Badge({ value }: { value: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ${sevClass[value] ?? "bg-muted text-muted-foreground"}`}>{value}</span>;
}

export function Disclaimer() {
  return (
    <p className="rounded-md border border-accent/30 bg-accent/5 p-3 text-xs text-foreground/80">
      <strong>Decision support only.</strong> Assessments in Streamspell support documentation and are not a substitute for review and judgement by a qualified structural engineer. Nothing here constitutes professional engineering certification.
    </p>
  );
}
