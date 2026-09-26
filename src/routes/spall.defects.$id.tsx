import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell, Badge, Card, Disclaimer } from "@/components/AppShell";
import { actions, area, STATUSES, useStore, volume, type DefectStatus } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/defects/$id")({
  head: ({ params }) => meta(`Defect ${params.id}`, "Detailed defect record with measurements, assessment, causes and history."),
  component: DefectPage,
});

function DefectPage() {
  const { id } = Route.useParams();
  const { defects, projects } = useStore();
  const d = defects.find((x) => x.id === id);
  const [status, setStatus] = useState<DefectStatus | "">("");
  const [by, setBy] = useState("");
  const [note, setNote] = useState("");
  if (!d) return <AppShell title="Defect not found"><Link to="/spall/defects" className="text-accent underline">Back to register</Link></AppShell>;
  const project = projects.find((p) => p.id === d.projectId);
  const related = defects.filter((x) => x.id !== d.id && x.projectId === d.projectId && (x.element === d.element || x.causes.some((c) => d.causes.includes(c))));

  const change = () => {
    if (!status || !by.trim()) { toast.error("Choose a new status and enter your name."); return; }
    actions.updateDefectStatus(d.id, status, by, note);
    toast.success("Status updated — change logged in history");
    setStatus(""); setNote("");
  };
  const yn = (b: boolean) => (b ? "Yes" : "No");

  return (
    <AppShell title={`${d.id} · ${d.type}`}>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Badge value={d.severity} /><span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">{d.status}</span>
        <Link to="/spall/projects/$id" params={{ id: d.projectId }} className="text-muted-foreground hover:text-accent">{project?.name}</Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <h2 className="font-display font-bold">Location & measurements</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[["Structure", d.structure], ["Element", d.element], ["Location", d.location], ["Level / grid", `${d.level || "—"} / ${d.grid || "—"}`], ["L × W × D", `${d.length} × ${d.width} × ${d.depth} cm`], ["Area", `${area(d)} m²`], ["Est. volume", `${volume(d)} L`], ["Orientation", d.orientation], ["Affected areas", d.areas], ["Observed", d.observed]].map(([k, v]) => (
                <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </Card>
          <Card>
            <h2 className="font-display font-bold">Condition assessment</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[["Extent", d.extent], ["Rebar exposed", yn(d.rebarExposed)], ["Rebar corrosion", yn(d.rebarCorrosion)], ["Loose concrete", yn(d.looseConcrete)], ["Water ingress", yn(d.waterIngress)]].map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>)}
              <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Risk to people</dt><dd><Badge value={d.riskPeople} /></dd></div>
              <div><dt className="text-xs uppercase tracking-wider text-muted-foreground">Risk to structure</dt><dd><Badge value={d.riskStructure} /></dd></div>
            </dl>
          </Card>
          <Card>
            <h2 className="font-display font-bold">Probable cause <span className="text-sm font-normal text-muted-foreground">(confidence: {d.confidence})</span></h2>
            <div className="mt-2 flex flex-wrap gap-2">{d.causes.map((c) => <span key={c} className="rounded-full bg-muted px-3 py-1 text-sm">{c}</span>)}</div>
            {d.causeNotes && <p className="mt-3 text-sm"><span className="text-xs uppercase tracking-wider text-muted-foreground">Evidence / reasoning: </span>{d.causeNotes}</p>}
          </Card>
          <Card>
            <h2 className="font-display font-bold">Recommendations</h2>
            <ul className="mt-2 list-inside list-disc text-sm">{d.actions.map((a) => <li key={a}>{a}</li>)}</ul>
            <p className="mt-3 text-sm">Priority <Badge value={d.priority} /> · Timeframe: <strong>{d.timeframe}</strong></p>
            {d.notes && <p className="mt-3 border-t pt-3 text-sm">{d.notes}</p>}
          </Card>
          <Disclaimer />
        </div>
        <div className="space-y-4">
          <Card>
            <h2 className="font-display font-bold">Update status</h2>
            <select className="field mt-3" value={status} onChange={(e) => setStatus(e.target.value as DefectStatus)}><option value="">Select new status…</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <input className="field mt-2" placeholder="Your name" value={by} onChange={(e) => setBy(e.target.value)} />
            <textarea className="field mt-2" rows={2} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn btn-primary mt-2 w-full justify-center" onClick={change}>Log change</button>
            <p className="mt-2 text-xs text-muted-foreground">Previous values are never overwritten — every change is appended to the timeline.</p>
          </Card>
          <Card>
            <h2 className="font-display font-bold">Timeline</h2>
            <ol className="mt-3 space-y-4 border-l-2 border-accent/40 pl-4">
              {[...d.history].reverse().map((h, i) => (
                <li key={i} className="relative text-sm"><span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full bg-accent" /><div className="text-xs text-muted-foreground">{h.date} · {h.by}</div>{h.text}</li>
              ))}
            </ol>
          </Card>
          <Card>
            <h2 className="font-display font-bold">Related defects</h2>
            <ul className="mt-2 space-y-1 text-sm">{related.length ? related.map((r) => <li key={r.id}><Link to="/spall/defects/$id" params={{ id: r.id }} className="text-accent hover:underline">{r.id}</Link> {r.type}</li>) : <li className="text-muted-foreground">None</li>}</ul>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
