import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Download } from "lucide-react";
import { AppShell, Disclaimer } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { spallReadingsOptions } from "@/lib/spall.queries";
import { getSpallReadingPhoto } from "@/lib/spall.functions";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/_authenticated/spall/readings")({
  head: () => ({ ...meta("Saved Concrete Readings", "Your private concrete inspection photo readings and wallet charges."), meta: [...meta("Saved Concrete Readings", "Your private concrete inspection photo readings and wallet charges.").meta, { name: "robots", content: "noindex" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(spallReadingsOptions(context.user.id)),
  component: SavedReadings,
});

function SavedReadings() {
  const { user } = Route.useRouteContext();
  const { data: readings } = useSuspenseQuery(spallReadingsOptions(user.id));
  const photo = useServerFn(getSpallReadingPhoto);
  const [search, setSearch] = useState("");
  const [images, setImages] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loadingPhoto, setLoadingPhoto] = useState("");
  const filtered = readings.filter((r) => `${r.filename} ${r.note} ${r.defect_id} ${r.reading ?? ""}`.toLowerCase().includes(search.toLowerCase()));
  return <AppShell title="Saved concrete readings" actions={<Button asChild><Link to="/spall/photos"><Camera className="h-4 w-4" />Photo analysis</Link></Button>}>
    <Disclaimer />
    <label className="mt-6 block max-w-lg text-sm font-medium">Search readings<input className="field mt-1" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    {!readings.length && <div className="py-16 text-center"><Camera className="mx-auto h-10 w-10 text-muted-foreground" /><h2 className="mt-4 font-display text-xl font-bold">No concrete readings yet</h2><Button asChild variant="outline" className="mt-4"><Link to="/spall/photos">Upload concrete photo</Link></Button></div>}
    {readings.length > 0 && !filtered.length && <p className="py-10 text-sm text-muted-foreground">No readings match your search.</p>}
    <div className="mt-6 space-y-4">{filtered.map((r) => <details key={r.id} className="rounded-lg border bg-card p-5">
      <summary className="cursor-pointer"><span className="font-medium break-words">{r.filename}</span><span className="mt-1 block text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()} · {r.defect_id || "Unassigned"} · {r.status === "completed" ? "1 coin" : r.status === "refunded" ? "Refunded · 0 coins" : "Processing · 1 coin reserved"}</span></summary>
      {r.note && <p className="mt-4 text-sm text-muted-foreground">Inspector note: {r.note}</p>}
      <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={loadingPhoto === r.id} onClick={async () => { setLoadingPhoto(r.id); setError(""); try { const image = await photo({ data: { id: r.id } }); setImages((all) => ({ ...all, [r.id]: image })); } catch { setError("This photo could not be loaded."); } finally { setLoadingPhoto(""); } }}><Camera className="h-4 w-4" />{loadingPhoto === r.id ? "Loading photo…" : "View photo"}</Button>{r.reading && <Button variant="outline" size="sm" onClick={() => { const url = URL.createObjectURL(new Blob([`${r.filename}\n${r.reading}`], { type: "text/plain" })); const a = document.createElement("a"); a.href = url; a.download = "concrete-reading.txt"; a.click(); URL.revokeObjectURL(url); }}><Download className="h-4 w-4" />Export reading</Button>}</div>
      {images[r.id] && <img src={images[r.id]} alt={r.filename} className="mt-4 max-h-96 w-full rounded-md object-contain" />}
      {r.reading && <div className="mt-5 whitespace-pre-wrap text-sm leading-relaxed">{r.reading}</div>}
      {r.error && <p className="mt-4 text-sm text-destructive">{r.error} Your coin was refunded.</p>}
      {r.status === "processing" && <p className="mt-4 text-sm text-muted-foreground">This reading is still processing. Do not submit another copy.</p>}
    </details>)}</div>
  </AppShell>;
}