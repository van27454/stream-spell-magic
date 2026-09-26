import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { AppShell, Card, Disclaimer } from "@/components/AppShell";
import { actions, ACTIONS, CAUSES, DEFECT_TYPES, SEVERITIES, STRUCTURES, useStore, type Defect, type Level3, type Severity } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/inspections/new")({
  head: () => meta("New Inspection", "Guided five-step wizard to record a concrete defect inspection."),
  component: Wizard,
});

const STEPS = ["Structure", "Defect", "Condition", "Cause", "Repair"];
type Draft = Omit<Defect, "id" | "history" | "inspectionId">;

function riskScore(d: Draft) {
  const s = { Low: 1, Moderate: 2, High: 3, Critical: 4 }[d.severity];
  const r = { Low: 0, Medium: 1, High: 2 };
  return Math.min(10, s * 1.5 + r[d.riskPeople] + r[d.riskStructure] + (d.looseConcrete ? 1 : 0) + (d.rebarCorrosion ? 0.5 : 0));
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} className={`rounded-md border px-3 py-1.5 text-sm ${value === o ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"}`}>{o}</button>
      ))}
    </div>
  );
}

function Chips({ value, options, onChange }: { value: string[]; options: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return <button key={o} type="button" onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={`rounded-full border px-3 py-1 text-sm ${on ? "border-accent bg-accent/10 font-medium text-accent" : "bg-card hover:bg-muted"}`}>{on && "✓ "}{o}</button>;
      })}
    </div>
  );
}

function Wizard() {
  const { projects } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [inspector, setInspector] = useState("");
  const [d, setD] = useState<Draft>({
    projectId: projects[0]?.id ?? "", structure: "Parking garage", element: "Slab", location: "", level: "", grid: "",
    type: "Concrete spalling", length: 0, width: 0, depth: 0, orientation: "Horizontal (soffit)", areas: 1, observed: new Date().toISOString().slice(0, 10),
    severity: "Moderate", extent: "Localized", rebarExposed: false, rebarCorrosion: false, looseConcrete: false, waterIngress: false,
    riskPeople: "Low", riskStructure: "Low", causes: [], confidence: "Medium", causeNotes: "", actions: [], priority: "Medium", timeframe: "3 months", notes: "", status: "Open",
  });
  const up = (p: Partial<Draft>) => setD({ ...d, ...p });
  const yn = (k: "rebarExposed" | "rebarCorrosion" | "looseConcrete" | "waterIngress", label: string) => (
    <label className="text-sm font-medium">{label}<Seg value={d[k] ? "Yes" : "No"} options={["Yes", "No"] as const} onChange={(v) => up({ [k]: v === "Yes" })} /></label>
  );

  const validate = () => {
    if (step === 0 && (!d.projectId || !d.location.trim())) return "Select a project and enter a location.";
    if (step === 1 && (d.length <= 0 || d.width <= 0 || d.depth < 0 || d.areas < 1)) return "Length and width must be greater than 0; depth cannot be negative.";
    if (step === 3 && d.causes.length === 0) return "Select at least one probable cause (use “Unknown” if unsure).";
    if (step === 4 && (d.actions.length === 0 || !inspector.trim())) return "Select at least one recommended action and enter the inspector name.";
    return null;
  };
  const next = () => {
    const err = validate();
    if (err) return toast.error(err);
    if (step < 4) return setStep(step + 1);
    const id = actions.addDefect(d, inspector);
    toast.success(`Defect ${id} recorded`);
    nav({ to: "/spall/defects/$id", params: { id } });
  };
  const score = riskScore(d);
  const num = (k: "length" | "width" | "depth" | "areas", label: string) => (
    <label className="text-sm font-medium">{label}<input type="number" min={0} step="any" className="field mt-1" value={d[k] || ""} onChange={(e) => up({ [k]: +e.target.value })} /></label>
  );

  return (
    <AppShell title="New Inspection" actions={<span />}>
      <ol className="mb-6 grid grid-cols-5 gap-2">
        {STEPS.map((s, i) => (
          <li key={s} className={`border-t-4 pt-2 text-xs font-semibold sm:text-sm ${i <= step ? "border-accent text-foreground" : "border-border text-muted-foreground"}`}>
            <span className="hidden sm:inline">Step {i + 1} — </span>{s}
          </li>
        ))}
      </ol>
      <Card className="max-w-4xl">
        {step === 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium sm:col-span-2">Project<select className="field mt-1" value={d.projectId} onChange={(e) => up({ projectId: e.target.value })}>{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label className="text-sm font-medium">Structure<select className="field mt-1" value={d.structure} onChange={(e) => up({ structure: e.target.value })}>{STRUCTURES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="text-sm font-medium">Element / component<select className="field mt-1" value={d.element} onChange={(e) => up({ element: e.target.value })}>{STRUCTURES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="text-sm font-medium">Location *<input className="field mt-1" placeholder="e.g. Bay 12, soffit" value={d.location} onChange={(e) => up({ location: e.target.value })} /></label>
            <label className="text-sm font-medium">Elevation / level<input className="field mt-1" value={d.level} onChange={(e) => up({ level: e.target.value })} /></label>
            <label className="text-sm font-medium">Grid / reference<input className="field mt-1" value={d.grid} onChange={(e) => up({ grid: e.target.value })} /></label>
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-medium sm:col-span-2">Defect type<select className="field mt-1" value={d.type} onChange={(e) => up({ type: e.target.value })}>{DEFECT_TYPES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="text-sm font-medium">Date observed<input type="date" className="field mt-1" value={d.observed} onChange={(e) => up({ observed: e.target.value })} /></label>
            {num("length", "Length (cm) *")}{num("width", "Width (cm) *")}{num("depth", "Depth (cm)")}
            <div className="rounded-md bg-muted p-3 text-sm"><div className="text-xs text-muted-foreground">Area (calculated)</div><div className="font-mono font-semibold">{((d.length * d.width) / 10000).toFixed(3)} m²</div></div>
            <div className="rounded-md bg-muted p-3 text-sm"><div className="text-xs text-muted-foreground">Est. volume (calculated)</div><div className="font-mono font-semibold">{((d.length * d.width * d.depth) / 1000).toFixed(2)} L</div></div>
            {num("areas", "No. of affected areas")}
            <label className="text-sm font-medium sm:col-span-3">Orientation<Seg value={d.orientation} options={["Horizontal (soffit)", "Horizontal (top)", "Vertical", "Inclined"]} onChange={(v) => up({ orientation: v })} /></label>
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium sm:col-span-2">Severity<Seg<Severity> value={d.severity} options={SEVERITIES} onChange={(v) => up({ severity: v })} /></label>
              <label className="text-sm font-medium">Extent<Seg value={d.extent} options={["Localized", "Moderate", "Widespread"]} onChange={(v) => up({ extent: v })} /></label>
              {yn("rebarExposed", "Reinforcement exposed")}{yn("rebarCorrosion", "Reinforcement corrosion visible")}{yn("looseConcrete", "Loose concrete present")}{yn("waterIngress", "Water ingress")}
              <label className="text-sm font-medium">Risk to people<Seg<Level3> value={d.riskPeople} options={["Low", "Medium", "High"]} onChange={(v) => up({ riskPeople: v })} /></label>
              <label className="text-sm font-medium">Risk to structure<Seg<Level3> value={d.riskStructure} options={["Low", "Medium", "High"]} onChange={(v) => up({ riskStructure: v })} /></label>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Indicative risk</div>
              <div className={`mt-2 font-display text-5xl font-extrabold ${score >= 7 ? "text-destructive" : score >= 4.5 ? "text-accent" : "text-success"}`}>{score.toFixed(1)}</div>
              <div className="mt-3 h-2 overflow-hidden rounded bg-muted"><div className={`h-full ${score >= 7 ? "bg-destructive" : score >= 4.5 ? "bg-accent" : "bg-success"}`} style={{ width: `${score * 10}%` }} /></div>
              <p className="mt-3 text-xs text-muted-foreground">Screening aid based on your inputs — not a calculated structural capacity.</p>
            </div>
            <div className="lg:col-span-2"><Disclaimer /></div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-5">
            <div><div className="text-sm font-medium">Probable causes (select all that apply)</div><Chips value={d.causes} options={CAUSES} onChange={(v) => up({ causes: v })} /></div>
            <label className="block text-sm font-medium">Confidence<Seg<Level3> value={d.confidence} options={["Low", "Medium", "High"]} onChange={(v) => up({ confidence: v })} /></label>
            <label className="block text-sm font-medium">Reasoning / evidence<textarea rows={4} className="field mt-1" placeholder="What observations support these causes?" value={d.causeNotes} onChange={(e) => up({ causeNotes: e.target.value })} /></label>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-5">
            <div><div className="text-sm font-medium">Recommended actions</div><Chips value={d.actions} options={ACTIONS} onChange={(v) => up({ actions: v })} /></div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm font-medium">Priority<Seg<Level3> value={d.priority} options={["Low", "Medium", "High"]} onChange={(v) => up({ priority: v })} /></label>
              <label className="text-sm font-medium">Suggested timeframe<select className="field mt-1" value={d.timeframe} onChange={(e) => up({ timeframe: e.target.value })}>{["Immediate", "Within 1 month", "3 months", "6 months", "12 months", "Next inspection"].map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="text-sm font-medium">Inspector name *<input className="field mt-1" value={inspector} onChange={(e) => setInspector(e.target.value)} /></label>
            </div>
            <label className="block text-sm font-medium">Notes<textarea rows={3} className="field mt-1" value={d.notes} onChange={(e) => up({ notes: e.target.value })} /></label>
          </div>
        )}
        <div className="mt-6 flex justify-between border-t pt-4">
          <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          <button className="btn btn-primary" onClick={next}>{step < 4 ? "Continue" : <><Check className="h-4 w-4" /> Save defect</>}</button>
        </div>
      </Card>
    </AppShell>
  );
}
