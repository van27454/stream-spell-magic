import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { askOracle, ORACLE_FOCUS, type OracleFocus } from "@/lib/oracle-ai.functions";
import { moonPhase } from "@/lib/zodiac";
import { askTarot, SPREADS, type SpreadId, type TarotCard } from "@/lib/tarot.functions";
import { FORECASTS } from "@/lib/mystic-content";
import { ReadingResult } from "@/components/mystic/ReadingResult";
import { useQueryClient } from "@tanstack/react-query";

type Mode = "oracle" | "tarot";

export function AskOracle() {
  const ask = useServerFn(askOracle);
  const draw = useServerFn(askTarot);
  const qc = useQueryClient();
  const [mode, setMode] = useState<Mode>("oracle");
  const [spread, setSpread] = useState<SpreadId>("three");
  const [q, setQ] = useState("");
  const [sign, setSign] = useState("");
  const [focus, setFocus] = useState<OracleFocus>("general");
  const [moon, setMoon] = useState("");
  useEffect(() => { setMoon(moonPhase().name); }, []);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState("");
  const [cards, setCards] = useState<TarotCard[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [coins, setCoins] = useState<number | null>(null);
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      setSignedIn(!!data.user);
      if (data.user) {
        const { data: p } = await supabase.from("profiles").select("coins, sign").eq("id", data.user.id).maybeSingle();
        if (p) { setCoins(p.coins); if (p.sign) setSign((s) => s || p.sign!); }
      }
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => { load(); });
    return () => sub.subscription.unsubscribe();
  }, []);

  const switchMode = (m: Mode) => {
    if (m === mode || busy) return;
    setMode(m); setReading(""); setCards(null); setRevealed(false); setError(""); setSaveNotice("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (q.trim().length < 5) { setError("Please write a question of at least a few words."); return; }
    setBusy(true); setError(""); setReading(""); setCards(null); setRevealed(false); setSaveNotice("");
    try {
      if (mode === "tarot") {
        const r = await draw({ data: { question: q, sign: sign || undefined, spread } });
        if (r.ok) {
          setCards(r.cards); setReading(r.text); setCoins(r.coins);
          setTimeout(() => setRevealed(true), 450);
        } else setError(r.error);
      } else {
        const r = await ask({ data: { question: q, sign: sign || undefined, focus } });
        if (r.ok) { setReading(r.text); setCoins(r.coins); setSaveNotice(r.saved ? "Saved to My readings." : "Your reading is shown here, but could not be saved to your account."); } else setError(r.error);
      }
      qc.invalidateQueries({ queryKey: ["my-account"] });
    } catch { setError("Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <section id="oracle-reading" className="mx-auto mt-12 max-w-3xl scroll-mt-24 px-5">
      <form onSubmit={submit} className="glass space-y-4 p-5 sm:p-8" aria-labelledby="oracle-title">
        <div className="eyebrow">Personal reading</div>
        <h2 id="oracle-title" className="text-3xl">Ask the oracle</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">Ask one clear question about something you can influence. Your reading explains a symbolic message, what it could mean, and one small step you can take.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Reading type">
          <button type="button" disabled={busy} onClick={() => switchMode("oracle")} aria-pressed={mode === "oracle"}
            className={mode === "oracle" ? "rounded-full border border-gold bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-soft" : "rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"}>
            Oracle reading
          </button>
          <button type="button" disabled={busy} onClick={() => switchMode("tarot")} aria-pressed={mode === "tarot"}
            className={mode === "tarot" ? "rounded-full border border-gold bg-gold/10 px-4 py-1.5 text-sm font-semibold text-gold-soft" : "rounded-full border border-border px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"}>
            Tarot cards
          </button>
        </div>
        {mode === "tarot" && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Card spread">
              {(Object.keys(SPREADS) as SpreadId[]).map((id) => (
                <button key={id} type="button" disabled={busy} onClick={() => setSpread(id)} aria-pressed={spread === id}
                  className={spread === id ? "rounded-full border border-gold bg-gold/10 px-3.5 py-1 text-xs font-semibold text-gold-soft" : "rounded-full border border-border px-3.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"}>
                  {SPREADS[id].label}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{SPREADS[spread].blurb} Drawn from the full 78-card deck — Major and Minor Arcana.</p>
          </div>
        )}
        {mode === "oracle" && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Reading focus">
              {(Object.keys(ORACLE_FOCUS) as OracleFocus[]).map((id) => (
                <button key={id} type="button" disabled={busy} onClick={() => setFocus(id)} aria-pressed={focus === id}
                  className={focus === id ? "rounded-full border border-gold bg-gold/10 px-3.5 py-1 text-xs font-semibold text-gold-soft" : "rounded-full border border-border px-3.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"}>
                  {ORACLE_FOCUS[id]}
                </button>
              ))}
            </div>
            {moon && <p className="text-xs text-muted-foreground">Approximate moon phase: <span className="text-gold-soft">{moon}</span>. Moon and zodiac themes are metaphors, not evidence about your future.</p>}
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Not sure what to ask? Start with one of these:</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Example questions">
                {["How can I communicate more clearly in my relationship?", "What could help me take the next step at work?", "How can I feel more grounded this week?"].map((question) => <button key={question} type="button" disabled={busy} onClick={() => { setQ(question); setError(""); }} className="rounded-xl border border-border px-3 py-2 text-left text-xs leading-relaxed text-foreground/80 hover:border-gold/50">{question}</button>)}
              </div>
            </div>
          </div>
        )}
        {signedIn === false && (
          <p className="text-sm text-muted-foreground"><Link to="/auth" className="text-gold underline">Sign in or create a free account</Link> to ask. New accounts get 3 free coins; each reading costs 1 coin.</p>
        )}
        {signedIn && coins !== null && (
          <p className="text-sm text-muted-foreground">Wallet: <span className="text-gold">{coins} coins</span> · 1 coin per reading · <Link to="/account" className="underline">My readings</Link></p>
        )}
        <label htmlFor="oracle-question" className="block text-sm font-medium">Your Oracle or Tarot question</label>
        <textarea id="oracle-question" rows={3} maxLength={500} disabled={busy} aria-describedby="oracle-question-help" className="input-mystic" placeholder={mode === "tarot" ? "What question do you bring to the cards?" : "What would you like help reflecting on?"} value={q} onChange={(e) => setQ(e.target.value)} />
        <p id="oracle-question-help" className="text-xs text-muted-foreground">A few words of context help. Ask “What can I do?” rather than asking for a guaranteed outcome. {q.length}/500 characters.</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select aria-label="Your zodiac sign" disabled={busy} className="input-mystic sm:w-48" value={sign} onChange={(e) => setSign(e.target.value)}>
            <option value="">Your sign (optional)</option>
            {FORECASTS.map((f) => <option key={f.sign}>{f.sign}</option>)}
          </select>
          <button disabled={busy || !signedIn || coins === 0} className="btn-gold flex-1 disabled:opacity-60">
            {busy ? (mode === "tarot" ? "Shuffling the deck…" : "Preparing your reading…") : mode === "tarot" ? `Draw ${SPREADS[spread].positions.length === 1 ? "a card" : `${SPREADS[spread].positions.length} cards`}` : "Reveal my reading"}
          </button>
        </div>
        {busy && <p role="status" className="text-sm text-muted-foreground">Your reading is being prepared. Please keep this page open.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {cards && (
          <div className="flex flex-wrap justify-center gap-3 pt-2 sm:gap-5">
            {cards.map((c, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <div className="tarot-scene h-44 w-[7.2rem] sm:h-52 sm:w-32">
                  <div className={`tarot-flip ${revealed ? "revealed" : ""}`} style={{ transitionDelay: `${i * 280}ms` }}>
                    <div className="tarot-face tarot-back" aria-hidden>
                      <span className="text-3xl text-gold/70">✶</span>
                    </div>
                    <div className={`tarot-face tarot-front flex flex-col items-center justify-between p-3 text-center ${c.orientation === "reversed" ? "tarot-reversed" : ""}`}>
                      <span className="text-[10px] tracking-[0.25em] text-muted-foreground">{c.numeral}</span>
                      <span className="text-4xl text-gold">{c.glyph}</span>
                      <span className="serif text-sm leading-tight">{c.name}</span>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{c.orientation === "reversed" ? "Reversed" : "Upright"}</span>
                    </div>
                  </div>
                </div>
                <span className="w-24 text-center text-xs font-medium text-foreground/80 sm:w-28">{c.position}</span>
                <span className="w-24 text-center text-[10px] leading-snug text-muted-foreground sm:w-28">{c.keywords}</span>
              </div>
            ))}
          </div>
        )}
        {reading && mode === "oracle" && <div aria-label="Oracle reading result"><ReadingResult text={reading} />{saveNotice && <p className="mt-4 text-xs text-muted-foreground">{saveNotice}</p>}</div>}
        {reading && mode === "tarot" && (
          <div className="animate-pagein space-y-4 border-t border-border/60 pt-5 leading-relaxed text-foreground/90">
            {reading.split(/\n+/).filter(Boolean).map((line, i) =>
              line.startsWith("Affirmation:")
                ? <p key={i} className="serif rounded-lg border border-gold/40 bg-gold/5 px-4 py-3 text-center text-lg text-gold-soft">{line.replace("Affirmation:", "").trim()}</p>
                : <p key={i}>{line}</p>)}
          </div>
        )}
        <p className="text-xs text-muted-foreground">AI-powered reading for reflection only. No result is guaranteed and it does not replace professional advice.</p>
      </form>
    </section>
  );
}
