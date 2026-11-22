import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Hand, Upload, X, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readPalmPhoto } from "@/lib/palm-ai.functions";
import { PALM_PHOTO_MAX_BYTES } from "@/lib/palm-photo";

export function PalmReading() {
  const read = useServerFn(readPalmPhoto);
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reading, setReading] = useState("");
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const choose = (next: File | undefined) => {
    setError(""); setReading(""); setFile(null);
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type)) { setError("Please choose a JPG, PNG or WebP photo."); return; }
    if (!next.size || next.size > PALM_PHOTO_MAX_BYTES) { setError("Please choose a non-empty photo under 4 MB."); return; }
    setFile(next);
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || busy) return;
    setBusy(true); setError(""); setReading("");
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
        reader.onerror = () => reject(new Error("Photo could not be opened."));
        reader.readAsDataURL(file);
      });
      const mediaType = file.type;
      if (mediaType !== "image/jpeg" && mediaType !== "image/png" && mediaType !== "image/webp") return;
      const result = await read({ data: { image, mediaType, ...(note.trim() ? { note } : {}) } });
      if (result.ok) setReading(result.text); else setError(result.error);
    } catch { setError("Your palm reading could not be completed. Please try again."); }
    finally { setBusy(false); }
  };
  return (
    <section id="palm-reading" className="mx-auto mt-16 max-w-3xl scroll-mt-24 px-5">
      <form onSubmit={submit} className="glass space-y-5 p-5 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div><div className="eyebrow">Free photo reading</div><h2 className="mt-2 text-3xl">Read my palm</h2></div>
          <Hand className="h-8 w-8 shrink-0 text-gold" aria-hidden />
        </div>
        <p className="text-sm text-muted-foreground">A symbolic reflection from your palm. Free, with no account or coins required.</p>
        <input ref={input} type="file" aria-label="Palm photo" accept="image/jpeg,image/png,image/webp" disabled={busy} className="sr-only" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
        {preview ? (
          <div className="relative overflow-hidden rounded-md border border-border bg-background">
            <img src={preview} alt="Your uploaded palm" className="h-72 w-full object-contain sm:h-96" />
            <Button type="button" variant="outline" size="icon" title="Remove photo" aria-label="Remove photo" disabled={busy} className="absolute right-3 top-3" onClick={() => choose(undefined)}><X className="h-4 w-4" /></Button>
          </div>
        ) : (
          <Button type="button" variant="outline" disabled={busy} className="h-40 w-full flex-col gap-3 border-dashed text-foreground" onClick={() => input.current?.click()}><Upload className="h-6 w-6 text-gold" />Choose a palm photo</Button>
        )}
        <p className="text-xs text-muted-foreground">Open palm, fingers relaxed, in good light. JPG, PNG or WebP, under 4 MB.</p>
        <label className="block text-sm">Your question <span className="text-muted-foreground">(optional)</span><textarea rows={2} maxLength={400} value={note} disabled={busy} onChange={(e) => setNote(e.target.value)} className="input-mystic mt-2" /></label>
        <Button type="submit" disabled={!file || busy} className="btn-gold h-auto w-full whitespace-normal"><span className="flex items-center justify-center gap-2">{busy ? <LoaderCircle className="h-4 w-4 motion-safe:animate-spin" /> : <Sparkles className="h-4 w-4" />}{busy ? "Reading your palm…" : "Get free palm reading"}</span></Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div role="status" aria-live="polite" aria-busy={busy}>{reading && <div className="space-y-3 border-t border-border pt-5 leading-relaxed text-foreground">{reading.split(/\n+/).filter(Boolean).map((line, i) => <p key={i} className={line.endsWith(":") ? "serif text-xl text-gold-soft" : ""}>{line}</p>)}</div>}</div>
        <p className="text-xs text-muted-foreground">Your photo is sent for AI analysis but is not saved to your Streamspell account. Palmistry is not scientifically validated; this reading is for entertainment and reflection only. No result is guaranteed. It does not replace professional advice.</p>
      </form>
    </section>
  );
}