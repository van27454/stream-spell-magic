import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askOracle } from "@/lib/oracle-ai.functions";
import { FORECASTS } from "@/lib/mystic-content";

export function AskOracle() {
  const ask = useServerFn(askOracle);
  const [q, setQ] = useState("");
  const [sign, setSign] = useState("");
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim().length < 5) { setError("Please write a question of at least a few words."); return; }
    setBusy(true); setError(""); setReading("");
    try {
      const r = await ask({ data: { question: q, sign: sign || undefined } });
      if (r.ok) setReading(r.text); else setError(r.error);
    } catch { setError("Something went wrong. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <section className="mx-auto mt-16 max-w-3xl px-5">
      <form onSubmit={submit} className="glass space-y-4 p-8">
        <div className="eyebrow">Personal reading</div>
        <h2 className="text-3xl">Ask the oracle</h2>
        <textarea rows={3} maxLength={500} className="input-mystic" placeholder="What is on your heart today?" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className="input-mystic sm:w-48" value={sign} onChange={(e) => setSign(e.target.value)}>
            <option value="">Your sign (optional)</option>
            {FORECASTS.map((f) => <option key={f.sign}>{f.sign}</option>)}
          </select>
          <button disabled={busy} className="btn-gold flex-1 disabled:opacity-60">{busy ? "The cards are turning…" : "Reveal my reading"}</button>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {reading && <div className="animate-pagein whitespace-pre-line border-t border-border/60 pt-5 leading-relaxed text-foreground/90">{reading}</div>}
        <p className="text-xs text-muted-foreground">AI-powered reading for reflection only. No result is guaranteed and it does not replace professional advice.</p>
      </form>
    </section>
  );
}
