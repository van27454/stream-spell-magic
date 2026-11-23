import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type MouseEvent } from "react";
import { Upload, Trash2 } from "lucide-react";
import { AppShell, Card } from "@/components/AppShell";
import { SpallPhotoReading } from "@/components/SpallPhotoReading";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/photos")({
  head: () => meta("Concrete Photo Analysis", "Upload concrete damage photos for a detailed 1-coin inspection reading, annotate visible areas and save results privately."),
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
  const fileInput = useRef<HTMLInputElement>(null);
  const cur = photos.find((p) => p.id === sel);
  const upd = (p: Partial<Photo>) => setPhotos(photos.map((x) => (x.id === sel ? { ...x, ...p } : x)));

  const pos = (e: MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  return (
    <AppShell title="Photo Analysis">
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <Card>
          <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => fileInput.current?.click()}><Upload className="h-4 w-4" />Upload photos</Button>
            <input ref={fileInput} aria-label="Concrete photos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => {
              const files = [...(e.target.files ?? [])].map((f) => ({ id: crypto.randomUUID(), url: URL.createObjectURL(f), name: f.name, defectId: "", note: "", boxes: [], file: f }));
              setPhotos([...photos, ...files]);
              if (files[0]) setSel(files[0].id);
              e.target.value = "";
            }} />
          <ul className="mt-4 space-y-2">
            {photos.map((p) => (
              <li key={p.id}><Button variant="outline" onClick={() => setSel(p.id)} className={`h-auto w-full justify-start gap-2 p-1.5 text-left text-xs ${sel === p.id ? "border-accent" : ""}`}>
                <img src={p.url} alt="" className="h-10 w-10 shrink-0 rounded object-cover" /><span className="truncate">{p.name}</span>
              </Button></li>
            ))}
          </ul>
          {!photos.length && <p className="mt-4 text-sm text-muted-foreground">No photos yet.</p>}
          <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">Concrete damage readings cost 1 coin. Photos are saved privately when a reading starts.</p>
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
                <img src={cur.url} alt={cur.name} className="max-h-[640px] w-full object-contain" draggable={false} />
                {[...cur.boxes, ...(drag ? [{ ...drag, x: Math.min(drag.x, drag.x + drag.w), y: Math.min(drag.y, drag.y + drag.h), w: Math.abs(drag.w), h: Math.abs(drag.h) }] : [])].map((b, i) => (
                  <div key={i} className="absolute border-2 border-accent bg-accent/10" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}>
                    {b.label && <span className="absolute -top-5 left-0 rounded bg-accent px-1 text-[10px] font-bold text-accent-foreground">{b.label}</span>}
                  </div>
                ))}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">Assign to defect<select className="field mt-1" value={cur.defectId} onChange={(e) => upd({ defectId: e.target.value })}><option value="">Unassigned</option>{defects.map((d) => <option key={d.id} value={d.id}>{d.id} — {d.type}</option>)}</select></label>
                <label className="text-sm font-medium">Inspector notes<input maxLength={2000} className="field mt-1" value={cur.note} onChange={(e) => upd({ note: e.target.value })} /></label>
              </div>
              <ul className="mt-3 space-y-1">
                {cur.boxes.map((b, i) => (
                  <li key={i} className="flex items-center gap-2"><input className="field" value={b.label} onChange={(e) => upd({ boxes: cur.boxes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                    <Button aria-label="Remove area" variant="outline" size="icon" onClick={() => upd({ boxes: cur.boxes.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button></li>
                ))}
              </ul>
              <SpallPhotoReading key={cur.id} file={cur.file} note={cur.note} defectId={cur.defectId} />
            </>
          )}
        </Card>
      </div>
    </AppShell>
  );
}
