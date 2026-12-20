import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getMyAccount, updateMyProfile } from "@/lib/account.functions";
import type { TarotCard } from "@/lib/tarot.functions";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";
import { FORECASTS } from "@/lib/mystic-content";
import { SPALL_READING_COST } from "@/lib/spall.schemas";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "My readings & wallet | Streamspell" }, { name: "robots", content: "noindex" }, { name: "description", content: "Your saved oracle readings and coin wallet." }, { property: "og:title", content: "My readings & wallet | Streamspell" }, { property: "og:description", content: "Your saved oracle readings and coin wallet." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Account,
});

function Account() {
  const fetchAccount = useServerFn(getMyAccount);
  const save = useServerFn(updateMyProfile);
  const qc = useQueryClient();
  const nav = useNavigate();
  const { data, isLoading, error } = useQuery({ queryKey: ["my-account"], queryFn: () => fetchAccount() });
  const [name, setName] = useState("");
  const [sign, setSign] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => { if (data) { setName(data.profile.display_name ?? ""); setSign(data.profile.sign ?? ""); } }, [data]);

  const signOut = async () => {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  };
  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await save({ data: { display_name: name, sign } }); toast.success("Saved"); qc.invalidateQueries({ queryKey: ["my-account"] }); }
    catch { toast.error("Could not save"); }
  };

  return (
    <SiteLayout>
      <PageHero eyebrow="Your sanctuary" title={data?.profile.display_name ? `Welcome, ${data.profile.display_name}` : "My readings"} />
      <div className="mx-auto max-w-4xl space-y-8 px-5 pb-20">
        {isLoading && <p className="text-muted-foreground">Loading…</p>}
        {error && <p className="text-destructive">Could not load your account. Please refresh.</p>}
        {data && (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="glass p-6">
                <div className="eyebrow">Coin wallet</div>
                <div className="mt-2 font-display text-5xl text-gold">{data.profile.coins}</div>
                <p className="mt-1 text-sm text-muted-foreground">coins · each oracle reading costs 1 coin</p>
                <p className="mt-2 text-sm text-muted-foreground">Each concrete damage reading costs {SPALL_READING_COST} coin from this same wallet. Crypto purchases add coins after owner approval.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link to="/oracle" className="btn-gold">Ask the oracle</Link>
                  <Link to="/coins" className="rounded-full border border-gold/60 px-4 py-2 text-sm text-gold-soft hover:bg-gold/10">Buy coins</Link>
                  <Link to="/spall/photos" className="rounded-full border border-gold/60 px-4 py-2 text-sm text-gold-soft hover:bg-gold/10">Read concrete damage · {SPALL_READING_COST} coin</Link>
                </div>
                {data.transactions.length > 0 && (
                  <ul className="mt-5 space-y-1 text-sm">
                    {data.transactions.slice(0, 6).map((t) => (
                      <li key={t.id} className="flex justify-between text-muted-foreground">
                        <span>{t.reason} · {new Date(t.created_at).toLocaleDateString()}</span>
                        <span className={t.amount > 0 ? "text-gold" : ""}>{t.amount > 0 ? `+${t.amount}` : t.amount}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <form onSubmit={saveProfile} className="glass space-y-3 p-6">
                <div className="eyebrow">Profile</div>
                <input className="input-mystic" placeholder="Your name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
                <select className="input-mystic" value={sign} onChange={(e) => setSign(e.target.value)}>
                  <option value="">Your star sign</option>
                  {FORECASTS.map((f) => <option key={f.sign}>{f.sign}</option>)}
                </select>
                <div className="flex gap-3">
                  <button className="btn-gold">Save</button>
                  <button type="button" onClick={signOut} className="rounded-full border border-border px-4 py-2 text-sm hover:bg-foreground/5">Sign out</button>
                </div>
              </form>
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl">Past readings</h2>
              {data.readings.length === 0 && <p className="text-muted-foreground">No readings yet. <Link to="/oracle" className="text-gold underline">Ask your first question</Link>.</p>}
              {data.readings.map((r) => (
                <button key={r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="glass block w-full p-5 text-left">
                  <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}{r.sign ? ` · ${r.sign}` : ""}{r.kind === "tarot" ? " · Tarot" : ""}</div>
                  <div className="mt-1 font-display text-xl">{r.question}</div>
                  {open === r.id && Array.isArray(r.cards) && (r.cards as unknown as TarotCard[]).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(r.cards as unknown as TarotCard[]).map((c, i) => (
                        <span key={i} className="rounded-full border border-gold/40 bg-gold/5 px-3 py-1 text-xs text-gold-soft">
                          {c.glyph} {c.position}: {c.name}{c.orientation === "reversed" ? " (reversed)" : ""}
                        </span>
                      ))}
                    </div>
                  )}
                  {open === r.id && <p className="mt-3 whitespace-pre-line leading-relaxed text-foreground/90">{r.reading}</p>}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </SiteLayout>
  );
}
