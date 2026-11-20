import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type MouseEvent } from "react";
import { Upload, Trash2, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { analyzeSpallPhoto } from "@/lib/spall-ai.functions";
import { AppShell, Card } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/photos")({
  head: () => meta("Free Photo Reading", "Send a photo of concrete and get a free AI first look at possible spalling, cracks and rust."),
  component: Photos,
});

interface Box { x: number; y: number; w: number; h: number; label: string }
interface Photo { id: string; url: string; name: string; defectId: string; note: string; boxes: Box[]; file: File; reading?: string | undefined; error?: string | undefined; busy?: boolean | undefined }

function Photos() {
  const { defects } = useStore();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<Box | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const cur = photos.find((p) => p.id === sel);
  const upd = (p: Partial<Photo>) => setPhotos(photos.map((x) => (x.id === sel ? { ...x, ...p } : x)));

  const analyze = useServerFn(analyzeSpallPhoto);
  const setP = (id: string, p: Partial<Photo>) => setPhotos((all) => all.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const runReading = async (ph: Photo) => {
    const type = ph.file.type;
    if (!["image/jpeg", "image/png", "image/webp"].includes(type)) return setP(ph.id, { error: "Please use a JPG, PNG or WebP photo." });
    if (ph.file.size > 4_400_000) return setP(ph.id, { error: "Photo is too large. Please use one under 4 MB." });
    setP(ph.id, { busy: true, error: undefined });
    const b64 = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] ?? ""); r.onerror = rej; r.readAsDataURL(ph.file); });
    try {
      const out = await analyze({ data: { image: b64, mediaType: type as "image/jpeg", ...(ph.note ? { note: ph.note } : {}) } });
      setP(ph.id, out.ok ? { reading: out.text, busy: false } : { error: out.error, busy: false });
    } catch { setP(ph.id, { error: "Something went wrong. Please try again.", busy: false }); }
  };

  const pos = (e: MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  return (
    <AppShell title="Photo Analysis">
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Card>
          <label className="btn btn-primary w-full cursor-pointer justify-center"><Upload className="h-4 w-4" /> Upload photos
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => {
              const files = [...(e.target.files ?? [])].map((f) => ({ id: crypto.randomUUID(), url: URL.createObjectURL(f), name: f.name, defectId: "", note: "", boxes: [], file: f }));
              setPhotos([...photos, ...files]);
              if (files[0]) setSel(files[0].id);
            }} />
          </label>
          <ul className="mt-4 space-y-2">
            {photos.map((p) => (
              <li key={p.id}><button onClick={() => setSel(p.id)} className={`flex w-full items-center gap-2 rounded-md border p-1.5 text-left text-xs ${sel === p.id ? "border-accent" : ""}`}>
                <img src={p.url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" /><span className="truncate">{p.name}</span>
              </button></li>
            ))}
          </ul>
          {!photos.length && <p className="mt-4 text-sm text-muted-foreground">No photos yet. Photos stay on this device for now.</p>}
        </Card>
        <Card>
          {!cur ? <div className="grid h-80 place-items-center text-sm text-muted-foreground">Upload or select a photo to annotate.</div> : (
            <>
              <p className="mb-2 text-xs text-muted-foreground">Click and drag on the photo to mark a defect area.</p>
              <div ref={ref} className="relative cursor-crosshair select-none overflow-hidden rounded-md"
                onMouseDown={(e) => { const p = pos(e); setDrag({ ...p, w: 0, h: 0, label: "" }); }}
                onMouseMove={(e) => { if (!drag) return; const p = pos(e); setDrag({ ...drag, w: p.x - drag.x, h: p.y - drag.y }); }}
                onMouseUp={() => {
                  if (drag && Math.abs(drag.w) > 1 && Math.abs(drag.h) > 1) {
                    const b = { x: Math.min(drag.x, drag.x + drag.w), y: Math.min(drag.y, drag.y + drag.h), w: Math.abs(drag.w), h: Math.abs(drag.h), label: `Area ${cur.boxes.length + 1}` };
                    upd({ boxes: [...cur.boxes, b] });
                  }
                  setDrag(null);
                }}>
                <img src={cur.url} alt={cur.name} className="w-full" draggable={false} />
                {[...cur.boxes, ...(drag ? [{ ...drag, x: Math.min(drag.x, drag.x + drag.w), y: Math.min(drag.y, drag.y + drag.h), w: Math.abs(drag.w), h: Math.abs(drag.h) }] : [])].map((b, i) => (
                  <div key={i} className="absolute border-2 border-accent bg-accent/10" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}>
                    {b.label && <span className="absolute -top-5 left-0 rounded bg-accent px-1 text-[10px] font-bold text-accent-foreground">{b.label}</span>}
                  </div>
                ))}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Assign to defect<select className="field mt-1" value={cur.defectId} onChange={(e) => upd({ defectId: e.target.value })}><option value="">Unassigned</option>{defects.map((d) => <option key={d.id} value={d.id}>{d.id} — {d.type}</option>)}</select></label>
                <label className="text-sm font-medium">Notes<input className="field mt-1" value={cur.note} onChange={(e) => upd({ note: e.target.value })} /></label>
              </div>
              <ul className="mt-3 space-y-1">
                {cur.boxes.map((b, i) => (
                  <li key={i} className="flex items-center gap-2"><input className="field" value={b.label} onChange={(e) => upd({ boxes: cur.boxes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                    <button aria-label="Remove area" className="btn" onClick={() => upd({ boxes: cur.boxes.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></button></li>
                ))}
              </ul>
              <div className="mt-4 rounded-md border p-3">
                <button className="btn btn-primary" disabled={cur.busy} onClick={() => runReading(cur)}><Sparkles className="h-4 w-4" /> {cur.busy ? "Reading photo…" : cur.reading ? "Read again" : "Get free reading"}</button>
                {cur.error && <p role="alert" className="mt-2 text-sm text-destructive">{cur.error}</p>}
                {cur.reading && <div className="mt-3 whitespace-pre-wrap text-sm">{cur.reading}</div>}
                <p className="mt-3 text-xs text-muted-foreground">Free AI first look. These are <em>possible visual indicators</em> for you to confirm, reject or edit — a photo alone can never establish structural safety. Photos are not saved.</p>
              </div>
            </>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
