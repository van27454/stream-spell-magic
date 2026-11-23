import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Coins, ScanLine, LoaderCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthIdentity } from "@/components/AuthIdentity";
import { analyzeConcretePhoto, restoreSpallAiAccess } from "@/lib/spall.functions";
import { spallWalletOptions } from "@/lib/spall.queries";
import { SPALL_PHOTO_MAX_BYTES, SPALL_READING_COST } from "@/lib/spall.schemas";

export function SpallPhotoReading({ file, note, defectId }: { file: File; note: string; defectId: string }) {
  const { userId } = useAuthIdentity();
  const wallet = useQuery({ ...spallWalletOptions(userId ?? "guest"), enabled: !!userId });
  const client = useQueryClient();
  const analyze = useServerFn(analyzeConcretePhoto);
  const restore = useServerFn(restoreSpallAiAccess);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState("");
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const run = async () => {
    if (!userId || busy) return;
    const mediaType = file.type;
    if (mediaType !== "image/jpeg" && mediaType !== "image/png" && mediaType !== "image/webp") { setError("Use a JPG, PNG or WebP photo."); return; }
    if (!file.size || file.size > SPALL_PHOTO_MAX_BYTES) { setError("Use a non-empty photo under 4 MB."); return; }
    const id = requestId ?? crypto.randomUUID();
    setRequestId(id); setBusy(true); setError("");
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = () => reject(new Error("Photo could not be opened.")); reader.readAsDataURL(file);
      });
      const result = await analyze({ data: { id, filename: file.name.slice(0, 200), image, mediaType, note, defectId } });
      if (result.ok) { setReading(result.text); setRequestId(null); }
      else { setError(result.error); setBlocked("blocked" in result && result.blocked === true); setRequestId(null); }
      await client.invalidateQueries({ queryKey: ["spall"] });
    } catch { setError("The reading response was interrupted. Check saved readings; retrying uses the same request and will not charge twice."); }
    finally { setBusy(false); }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([`Streamspell — Concrete photo reading\nPhoto: ${file.name}\nDefect: ${defectId || "Unassigned"}\n\n${reading}`], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = "concrete-reading.txt"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <section className="mt-6 border-t border-border pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><ScanLine className="h-5 w-5 text-accent" />Concrete damage reading</h2><span className="flex items-center gap-1.5 text-sm"><Coins className="h-4 w-4 text-accent" />{SPALL_READING_COST} coin</span></div>
      <p className="mt-2 text-sm text-muted-foreground">Visible observations, possible defects and confidence, causes to investigate, on-site checks and precautions.</p>
      {!userId ? <Button asChild variant="outline" className="mt-4"><Link to="/auth">Sign in to use coins</Link></Button> : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button disabled={busy || blocked || !wallet.data || wallet.data.coins < SPALL_READING_COST} onClick={run} className="bg-accent text-accent-foreground hover:bg-accent/90">{busy ? <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" /> : <ScanLine className="h-4 w-4" />}{busy ? "Inspecting photo…" : reading ? "New reading · 1 coin" : "Read concrete damage · 1 coin"}</Button>
          <span className="text-sm text-muted-foreground" aria-label="Coin balance">{wallet.data ? `Wallet: ${wallet.data.coins} coins` : wallet.isError ? "Wallet unavailable" : "Loading wallet…"}</span>
          <Button asChild variant="link" className="px-0"><Link to="/coins">Buy coins</Link></Button>
          <Button asChild variant="link" className="px-0"><Link to="/spall/readings">Saved readings</Link></Button>
        </div>
      )}
      {wallet.isError && <Button variant="outline" size="sm" className="mt-3" onClick={() => void wallet.refetch()}>Retry wallet</Button>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {blocked && wallet.data?.admin && <Button variant="outline" className="mt-3 h-auto whitespace-normal" disabled={busy} onClick={async () => { try { await restore(); setBlocked(false); setError("Access reset. Start a new reading after the service has been restored."); } catch { setError("Access could not be restored."); } }}>Resume after restoring AI access</Button>}
      <div role="status" aria-live="polite" aria-busy={busy}>{reading && <div className="mt-5 space-y-3 border-t pt-4 text-sm leading-relaxed">{reading.split(/\n+/).filter(Boolean).map((line, i) => <p key={i} className={line.endsWith(":") ? "font-semibold" : ""}>{line}</p>)}<Button variant="outline" size="sm" onClick={download}><Download className="h-4 w-4" />Export reading</Button></div>}</div>
      <p className="mt-4 text-xs text-muted-foreground">Your photo and reading are saved privately to your account. Failed readings refund the coin. AI observations are not engineering certification: a photo cannot establish structural safety. Significant concerns require a qualified structural engineer on site.</p>
    </section>
  );
}