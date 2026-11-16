import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { listReadings, deleteReading } from "@/lib/readings.functions";
import { SiteLayout, PageHero } from "@/components/mystic/SiteLayout";

export const Route = createFileRoute("/_authenticated/admin/readings")({
  head: () => ({ meta: [{ title: "Oracle readings | Streamspell" }, { name: "robots", content: "noindex" }, { name: "description", content: "Past oracle readings." }, { property: "og:title", content: "Oracle readings | Streamspell" }, { property: "og:description", content: "Past oracle readings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Readings,
});

function Readings() {
  const list = useServerFn(listReadings);
  const del = useServerFn(deleteReading);
  const qc = useQueryClient();
  const nav = useNavigate();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const q = useQuery({ queryKey: ["oracle-readings"], queryFn: () => list() });

  const remove = async (id: string) => {
    if (!confirm("Delete this reading?")) return;
    try { await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["oracle-readings"] }); }
    catch { toast.error("Could not delete reading"); }
  };
  const signOut = async () => { await supabase.auth.signOut(); qc.clear(); nav({ to: "/auth" }); };

  const rows = (q.data?.readings ?? []).filter((r) => !search || `${r.question} ${r.sign ?? ""}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <SiteLayout>
      <PageHero eyebrow="Owner dashboard" title="Past oracle readings" />
      <div className="mx-auto max-w-5xl px-5">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <input placeholder="Search questions or signs…" className="input-mystic flex-1" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Link to="/admin/coins" className="text-sm text-gold underline">Coin payments</Link>
          <button onClick={signOut} className="text-sm text-muted-foreground hover:text-foreground">Sign out</button>
        </div>
        {q.isLoading && <p className="text-muted-foreground">Loading…</p>}
        {q.error && <p className="text-destructive">Could not load readings.</p>}
        {q.data && !q.data.isAdmin && <div className="glass p-8 text-center text-muted-foreground">Your account does not have owner access yet.</div>}
        {q.data?.isAdmin && (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{rows.length} reading{rows.length === 1 ? "" : "s"}</p>
            {rows.length === 0 && <div className="glass p-8 text-center text-muted-foreground">No readings yet.</div>}
            <div className="space-y-3">
              {rows.map((r) => (
                <div key={r.id} className="glass p-5">
                  <div className="flex items-start justify-between gap-4">
                    <button className="text-left" onClick={() => setOpen(open === r.id ? null : r.id)}>
                      <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}{r.sign ? ` · ${r.sign}` : ""}</div>
                      <div className="mt-1 text-lg">{r.question}</div>
                    </button>
                    <button onClick={() => remove(r.id)} className="text-xs text-muted-foreground hover:text-destructive">Delete</button>
                  </div>
                  {open === r.id && <p className="mt-4 whitespace-pre-line border-t border-border/60 pt-4 text-sm leading-relaxed text-foreground/85">{r.reading}</p>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </SiteLayout>
  );
}
