import { useEffect, useState } from "react";
import { Reveal } from "@/components/mystic/SiteLayout";
import { FORECASTS } from "@/lib/mystic-content";
import { SIGN_DETAILS, dailyFocus, signFromBirthday } from "@/lib/zodiac";

export function ZodiacGuide() {
  const [today, setToday] = useState<Date | null>(null);
  const [birthday, setBirthday] = useState("");
  const [mine, setMine] = useState("");
  useEffect(() => { setToday(new Date()); }, []);
  const find = (v: string) => {
    setBirthday(v);
    const [, m, d] = v.split("-").map(Number);
    if (m && d) {
      const s = signFromBirthday(m, d).sign;
      setMine(s);
      setTimeout(() => document.getElementById(`sign-${s}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    }
  };
  return (
    <section className="mx-auto max-w-6xl px-5">
      <div className="glass mx-auto mb-8 flex max-w-xl flex-col items-center gap-3 p-6 text-center sm:flex-row sm:text-left">
        <label htmlFor="bday" className="flex-1 text-sm text-muted-foreground">Not sure of your sign? Enter your birthday.</label>
        <input id="bday" type="date" className="input-mystic sm:w-48" value={birthday} onChange={(e) => find(e.target.value)} />
      </div>
      {mine && <p className="mb-6 text-center text-lg">You are a <span className="text-gold">{mine}</span>.</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FORECASTS.map((f, i) => {
          const d = SIGN_DETAILS.find((x) => x.sign === f.sign)!;
          const focus = today ? dailyFocus(f.sign, today) : null;
          return (
            <Reveal key={f.sign} delay={(i % 3) * 90} className={`glass glass-hover p-7 ${mine === f.sign ? "ring-2 ring-gold" : ""}`}>
              <div id={`sign-${f.sign}`} className="flex items-center gap-3">
                <span className="text-3xl text-gold">{f.glyph}</span>
                <div><h2 className="text-2xl leading-none">{f.sign}</h2><p className="mt-1 text-xs text-muted-foreground">{d.dates}</p></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                <span className="rounded-full border border-border px-2 py-0.5">{d.element}</span>
                <span className="rounded-full border border-border px-2 py-0.5">{d.modality}</span>
                <span className="rounded-full border border-border px-2 py-0.5">{d.ruler}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              <dl className="mt-4 space-y-1 text-xs">
                <div><dt className="inline text-gold-soft">Gifts: </dt><dd className="inline text-muted-foreground">{d.gifts}</dd></div>
                <div><dt className="inline text-gold-soft">Growth: </dt><dd className="inline text-muted-foreground">{d.growth}</dd></div>
              </dl>
              {focus && (
                <div className="mt-4 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                  <span className="text-gold-soft">Today:</span> {focus.theme} · colour {focus.colour} · number {focus.number}
                </div>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
