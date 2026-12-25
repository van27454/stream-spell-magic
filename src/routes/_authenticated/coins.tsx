import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";
import { SPALL_READING_COST } from "@/lib/spall.schemas";
import { isTrc20Network, validCryptoTransaction, normalizeCryptoTransaction } from "@/lib/crypto-transactions";
import { RECONCILIATION_SPELL } from "@/lib/mystic-content";

export const Route = createFileRoute("/_authenticated/coins")({
  validateSearch: (s: Record<string, unknown>): { service?: string } =>
    typeof s["service"] === "string" ? { service: s["service"] } : {},
  head: () => ({ meta: [{ title: "Buy coins with crypto | Streamspell" }, { name: "robots", content: "noindex" }, { name: "description", content: "Top up your Streamspell coin wallet with a crypto payment." }, { property: "og:title", content: "Buy coins with crypto | Streamspell" }, { property: "og:description", content: "Top up your Streamspell coin wallet with a crypto payment." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Coins,
});

const STATUS: Record<string, string> = { pending: "Waiting for approval", approved: "Approved — coins added", rejected: "Not approved" };

function Coins() {
  const { service } = Route.useSearch();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["coin-shop"],
    queryFn: async () => {
      const [packs, wallets, purchases] = await Promise.all([
        supabase.from("coin_packs").select("*").eq("active", true).order("sort").order("coins"),
        supabase.from("crypto_wallets").select("*").eq("active", true).order("asset"),
        supabase.from("coin_purchases").select("*").order("created_at", { ascending: false }).limit(30),
      ]);
      return { packs: packs.data ?? [], wallets: wallets.data ?? [], purchases: purchases.data ?? [] };
    },
  });
  const [selectedPack, setPack] = useState("");
  const pack = selectedPack || (service === RECONCILIATION_SPELL.name ? q.data?.packs.find((x) => x.name === RECONCILIATION_SPELL.name)?.id ?? "" : "");
  const [wallet, setWallet] = useState("");
  const [tx, setTx] = useState("");
  const [busy, setBusy] = useState(false);
  const w = q.data?.wallets.find((x) => x.id === wallet);
  const p = q.data?.packs.find((x) => x.id === pack);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!p || !w) { toast.error("Choose a pack and wallet, then paste your transaction ID."); return; }
    if (!validCryptoTransaction(tx, w.network)) { toast.error(isTrc20Network(w.network) ? "TRC-20 transaction ID must contain exactly 64 hexadecimal characters (0–9, a–f)." : "Enter a transaction ID between 10 and 200 characters."); return; }
    setBusy(true);
    const { error } = await supabase.rpc("submit_coin_purchase", { _pack_id: pack, _wallet_id: wallet, _tx_hash: normalizeCryptoTransaction(tx, w.network) });
    setBusy(false);
    if (error) { toast.error(error.message.includes("duplicate") ? "That transaction ID was already submitted." : error.message); return; }
    toast.success("Payment submitted — your coins are added once it's approved.");
    setTx(""); qc.invalidateQueries({ queryKey: ["coin-shop"] });
  };

  const notReady = q.data && (q.data.packs.length === 0 || q.data.wallets.length === 0);

  return (
    <SiteLayout>
      <PageHero eyebrow="Coin wallet" title="Buy coins with crypto">Send a payment, paste the transaction ID, and your coins are added once the payment is checked.</PageHero>
      <div className="mx-auto max-w-3xl space-y-8 px-5 pb-16">
        <section className="glass p-6">
          <h2 className="text-2xl">Concrete readings · {SPALL_READING_COST} coin each</h2>
          <p className="mt-2 text-sm text-muted-foreground">Purchased coins go into the same wallet used for concrete damage readings. Send your real payment, submit its transaction ID, and wait for the owner to check and approve it before coins are added.</p>
          <Link to="/spall/photos" className="mt-3 inline-block text-sm text-gold underline">Open concrete photo readings</Link>
        </section>
        {notReady && <p className="glass p-6 text-center text-muted-foreground">Coin packs are not available yet. Please check back soon.</p>}
        {q.data && !notReady && (
          <form onSubmit={submit} className="glass space-y-6 p-8">
            <div>
              <div className="eyebrow mb-3">1 · Choose a pack</div>
              <div className="grid gap-3 sm:grid-cols-3">
                {q.data.packs.map((x) => (
                  <button type="button" key={x.id} onClick={() => setPack(x.id)} aria-pressed={pack === x.id}
                    className={`rounded-xl border p-4 text-left transition-colors ${pack === x.id ? "border-gold bg-gold/10" : "border-border hover:border-gold/50"}`}>
                    <div className="font-display text-3xl text-gold">{x.coins}</div>
                    <div className="text-xs text-muted-foreground">coins · {x.name}</div>
                    <div className="mt-2 text-sm">{Number(x.price)} {x.currency}</div>
                  </button>
                ))}
              </div>
              {p?.name === RECONCILIATION_SPELL.name && <p className="mt-3 text-sm text-muted-foreground">Reconciliation spell · $50 USD, payable here as 50 USDT. Owner approval credits 50 coins to your wallet once only. Please agree the spell timing with Streamspell separately; payment does not guarantee a reunion.</p>}
            </div>
            <div>
              <div className="eyebrow mb-3">2 · Choose how to pay</div>
              <select aria-label="Payment coin and network" className="input-mystic" value={wallet} onChange={(e) => setWallet(e.target.value)}>
                <option value="">Select a coin and network</option>
                {q.data.wallets.map((x) => <option key={x.id} value={x.id}>{x.asset} · {x.network}</option>)}
              </select>
              {w && p && (
                <div className="mt-3 rounded-xl border border-gold/40 bg-gold/5 p-4 text-sm">
                  <p>{w.asset === p.currency ? "Send exactly " : `Send the ${w.asset} equivalent of `}<span className="text-gold">{Number(p.price)} {p.currency}</span> on the <strong>{w.network}</strong> network to:</p>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="flex-1 break-all rounded bg-background/60 px-2 py-1 text-xs">{w.address}</code>
                    <button type="button" className="text-xs text-gold underline" onClick={() => { navigator.clipboard.writeText(w.address); toast.success("Address copied"); }}>Copy</button>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Only send {w.asset} on {w.network}. Payments on the wrong network may be lost.</p>
                </div>
              )}
            </div>
            <div>
              <div className="eyebrow mb-3">3 · Paste your transaction ID</div>
              <input aria-label="Transaction ID" aria-describedby="transaction-help" className="input-mystic" maxLength={200} placeholder="Transaction hash / ID" value={tx} onChange={(e) => setTx(e.target.value)} />
              <p id="transaction-help" className="mt-2 text-xs text-muted-foreground">{w && isTrc20Network(w.network) ? "Paste the 64-character transaction ID from your wallet, not an address or explorer link. Only 0–9 and a–f are allowed." : "Paste the transaction ID from your wallet."} A valid format does not prove payment; the owner checks the transfer before approval.</p>
              <p className="mt-2 text-xs text-muted-foreground">We never ask for your seed phrase or private keys.</p>
            </div>
            <button disabled={busy} className="btn-gold w-full disabled:opacity-60">{busy ? "Submitting…" : "Submit payment"}</button>
          </form>
        )}
        {q.data && q.data.purchases.length > 0 && (
          <div className="glass p-6">
            <div className="eyebrow mb-3">Your payments</div>
            <ul className="divide-y divide-border/60 text-sm">
              {q.data.purchases.map((x) => (
                <li key={x.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>{x.pack_name} · {x.coins} coins · {Number(x.price)} {x.currency} · {x.asset}</span>
                  <span className={x.status === "approved" ? "text-gold" : x.status === "rejected" ? "text-destructive" : "text-muted-foreground"}>{STATUS[x.status]}{x.note ? ` — ${x.note}` : ""}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link to="/account" className="inline-block text-sm text-muted-foreground underline">← Back to my wallet</Link>
      </div>
    </SiteLayout>
  );
}
