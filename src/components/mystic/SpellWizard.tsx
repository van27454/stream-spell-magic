import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useAuthIdentity } from "@/components/AuthIdentity";
import logo from "@/assets/streamspell-logo.asset.json";

const SpellWizardPanel = lazy(() => import("@/components/mystic/SpellWizardPanel"));

export function SpellWizard() {
  const [open, setOpen] = useState(false);
  const [activated, setActivated] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { userId } = useAuthIdentity();
  const close = () => { setOpen(false); button.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);
  return <div className="mystic pointer-events-none fixed inset-0 z-50 min-h-0! bg-transparent!">
    {activated && <ClientOnly><Suspense fallback={open ? <div role="status" className="pointer-events-auto fixed right-6 bottom-24 rounded-2xl border border-border bg-popover p-5">Opening the spellbook…</div> : null}><SpellWizardPanel key={userId ?? "guest"} open={open} close={close} /></Suspense></ClientOnly>}
    <button ref={button} type="button" aria-expanded={open} aria-haspopup="dialog" onClick={() => { setActivated(true); setOpen((value) => !value); }} className="pointer-events-auto fixed right-3 bottom-5 flex min-h-12 items-center gap-2 rounded-full border border-gold/50 bg-popover px-4 py-2 text-sm font-semibold text-gold-soft shadow-xl sm:right-6"><img src={logo.url} alt="" width={30} height={30} className="h-8 w-8 rounded-full" />Ask the Wizard</button>
  </div>;
}