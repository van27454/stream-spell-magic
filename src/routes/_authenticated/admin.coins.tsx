import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";
import { validCryptoTransaction, canApproveCryptoPurchase } from "@/lib/crypto-transactions";

export const Route = createFileRoute("/_authenticated/admin/coins")({
  head: () => ({ meta: [{ title: "Coin payments | Streamspell" }, { name: "robots", content: "noindex" }, { name: "description", content: "Manage coin packs, wallets and crypto payments." }, { property: "og:title", content: "Coin payments | Streamspell" }, { property: "og:description", content: "Manage coin packs, wallets and crypto payments." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminCoins,
});

function AdminCoins() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin-coins"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: u.user!.id, _role: "admin" });
      if (!isAdmin) return { isAdmin: false as const };
      const [packs, wallets, purchases] = await Promise.all([
        supabase.from("coin_packs").select("*").order("sort").order("coins"),
        supabase.from("crypto_wallets").select("*").order("asset"),
        supabase.from("coin_purchases").select("*").order("created_at", { ascending: false }).limit(200),
      ]);
      return { isAdmin: true as const, packs: packs.data ?? [], wallets: wallets.data ?? [], purchases: purchases.data ?? [] };
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-coins"] });
  const [np, setNp] = useState({ name: "", coins: "", price: "", currency: "EUR" });
  const [nw, setNw] = useState({ asset: "", network: "", address: "" });
  const [verified, setVerified] = useState<Record<string, boolean>>({});
  const [reviewing, setReviewing] = useState<string | null>(null);

  const addPack = async (e: React.FormEvent) => {
    e.preventDefault();
    const coins = parseInt(np.coins), price = parseFloat(np.price);
    if (!np.name.trim() || !(coins > 0) || !(price > 0)) { toast.error("Enter a name, coins and price."); return; }
    const { error } = await supabase.from("coin_packs").insert({ name: np.name.trim(), coins, price, currency: np.currency.trim().toUpperCase() || "EUR" });
    if (error) toast.error(error.message); else { setNp({ name: "", coins: "", price: "", currency: np.currency }); refresh(); }
  };
  const addWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nw.asset.trim() || !nw.network.trim() || nw.address.trim().length < 10) { toast.error("Enter coin, network and a public address."); return; }
    const { error } = await supabase.from("crypto_wallets").insert({ asset: nw.asset.trim(), network: nw.network.trim(), address: nw.address.trim() });
    if (error) toast.error(error.message); else { setNw({ asset: "", network: "", address: "" }); refresh(); }
  };
  const toggle = async (table: "coin_packs" | "crypto_wallets", id: string, active: boolean) => {
    const { error } = await supabase.from(table).update({ active: !active }).eq("id", id);
    if (error) toast.error(error.message); else refresh();
  };
  const review = async (id: string, approve: boolean) => {
    if (reviewing) return;
    const purchase = q.data?.isAdmin ? q.data.purchases.find((x) => x.id === id) : undefined;
    if (approve && (!purchase || !canApproveCryptoPurchase(purchase.tx_hash, purchase.network, verified[id] ?? false))) { toast.error("Check the successful transfer, recipient, network, asset and amount before approving."); return; }
    const note = approve ? null : prompt("Reason shown to the visitor (optional):") || null;
    setReviewing(id);
    try {
    const { error } = await supabase.rpc("review_coin_purchase", { _purchase_id: id, _approve: approve, ...(note ? { _note: note } : {}) });
    if (error) toast.error(error.message); else { toast.success(approve ? "Approved — coins credited" : "Rejected"); refresh(); }
    } finally { setReviewing(null); }
  };

  if (q.data && !q.data.isAdmin) return <SiteLayout><PageHero eyebrow="Owner dashboard" title="Owner access only" /></SiteLayout>;
  const d = q.data?.isAdmin ? q.data : null;
  const pending = d?.purchases.filter((x) => x.status === "pending") ?? [];
  const pill = "rounded-full border border-border px-3 py-1 text-xs";

  return (
    <SiteLayout>
      <PageHero eyebrow="Owner dashboard" title="Coin packs & crypto payments" />
      <div className="mx-auto max-w-5xl space-y-8 px-5 pb-16">
        <Link to="/admin/readings" className="text-sm text-muted-foreground underline">← Readings dashboard</Link>
        <section className="glass p-6">
          <h2 className="text-2xl">Waiting for approval ({pending.length})</h2>
          <p className="mt-1 text-sm text-muted-foreground">Check each transaction on a block explorer first. Approving adds the coins to the visitor's wallet straight away.</p>
          <ul className="mt-4 divide-y divide-border/60 text-sm">
            {pending.length === 0 && <li className="py-3 text-muted-foreground">Nothing waiting.</li>}
            {pending.map((x) => (
              <li key={x.id} className="space-y-2 py-3">
                <div className="flex flex-wrap justify-between gap-2"><span><strong>{x.pack_name}</strong> · {x.coins} coins · {Number(x.price)} {x.currency}</span><span className="text-muted-foreground">{new Date(x.created_at).toLocaleString()}</span></div>
                <div className="text-xs text-muted-foreground">{x.asset} · {x.network} → <code className="break-all">{x.address}</code></div>
                <div className="text-xs">Transaction: <code className="break-all text-gold-soft">{x.tx_hash}</code></div>
                {validCryptoTransaction(x.tx_hash, x.network) ? <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={verified[x.id] ?? false} onChange={(e) => setVerified({ ...verified, [x.id]: e.target.checked })} />I checked the successful transfer on the block explorer: correct recipient, network, asset and full payment amount.</label> : <p className="text-xs text-destructive">Invalid transaction ID — this request cannot be approved. Reject it and ask for the real transaction ID.</p>}
                <div className="flex gap-2"><button disabled={reviewing !== null || !canApproveCryptoPurchase(x.tx_hash, x.network, verified[x.id] ?? false)} onClick={() => review(x.id, true)} className="btn-gold px-4 py-1.5 text-sm disabled:opacity-50">Approve & credit</button><button disabled={reviewing !== null} onClick={() => review(x.id, false)} className={pill}>Reject</button></div>
              </li>
            ))}
          </ul>
        </section>
        <div className="grid gap-6 md:grid-cols-2">
          <section className="glass p-6">
            <h2 className="text-2xl">Coin packs</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {d?.packs.map((x) => <li key={x.id} className="flex justify-between gap-2"><span className={x.active ? "" : "opacity-50"}>{x.name} · {x.coins} coins · {Number(x.price)} {x.currency}</span><button className={pill} onClick={() => toggle("coin_packs", x.id, x.active)}>{x.active ? "Hide" : "Show"}</button></li>)}
            </ul>
            <form onSubmit={addPack} className="mt-4 grid grid-cols-2 gap-2">
              <input className="input-mystic col-span-2" placeholder="Pack name (e.g. Starter)" value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} />
              <input className="input-mystic" type="number" min={1} placeholder="Coins" value={np.coins} onChange={(e) => setNp({ ...np, coins: e.target.value })} />
              <input className="input-mystic" type="number" min={0} step="any" placeholder="Price" value={np.price} onChange={(e) => setNp({ ...np, price: e.target.value })} />
              <input className="input-mystic" placeholder="Currency" value={np.currency} onChange={(e) => setNp({ ...np, currency: e.target.value })} />
              <button className="btn-gold">Add pack</button>
            </form>
          </section>
          <section className="glass p-6">
            <h2 className="text-2xl">Receiving wallets</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {d?.wallets.map((x) => <li key={x.id} className="flex justify-between gap-2"><span className={`break-all ${x.active ? "" : "opacity-50"}`}>{x.asset} · {x.network}<br /><code className="text-xs text-muted-foreground">{x.address}</code></span><button className={pill} onClick={() => toggle("crypto_wallets", x.id, x.active)}>{x.active ? "Hide" : "Show"}</button></li>)}
            </ul>
            <form onSubmit={addWallet} className="mt-4 grid grid-cols-2 gap-2">
              <input className="input-mystic" placeholder="Coin (e.g. USDT)" value={nw.asset} onChange={(e) => setNw({ ...nw, asset: e.target.value })} />
              <input className="input-mystic" placeholder="Network (e.g. TRC-20)" value={nw.network} onChange={(e) => setNw({ ...nw, network: e.target.value })} />
              <input className="input-mystic col-span-2" placeholder="Public receiving address" value={nw.address} onChange={(e) => setNw({ ...nw, address: e.target.value })} />
              <button className="btn-gold col-span-2">Add wallet</button>
            </form>
            <p className="mt-3 text-xs text-muted-foreground">Public addresses only — never enter a seed phrase or private key.</p>
          </section>
        </div>
        {d && d.purchases.some((x) => x.status !== "pending") && (
          <section className="glass p-6">
            <h2 className="text-2xl">History</h2>
            <ul className="mt-3 divide-y divide-border/60 text-sm">
              {d.purchases.filter((x) => x.status !== "pending").map((x) => <li key={x.id} className="flex flex-wrap justify-between gap-2 py-2"><span>{x.coins} coins · {Number(x.price)} {x.currency} · {x.asset}</span><span className={x.status === "approved" ? "text-gold" : "text-destructive"}>{x.status}</span></li>)}
            </ul>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
