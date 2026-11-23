import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Printer } from "lucide-react";
import { AppShell, Badge, Card } from "@/components/AppShell";
import { area, useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/reports")({
  head: () => meta("Reports", "Generate professional concrete inspection reports and save them as PDF."),
  component: Reports,
});

function Reports() {
  const { projects, defects } = useStore();
  const [selectedProject, setPid] = useState("");
  const pid = selectedProject || projects[0]?.id || "";
  const [rev, setRev] = useState("A");
  const [company, setCompany] = useState("Streamspell");
  const p = projects.find((x) => x.id === pid);
  const pd = defects.filter((d) => d.projectId === pid);
  const [picked, setPicked] = useState<string[] | null>(null);
  const chosen = pd.filter((d) => (picked ?? pd.map((x) => x.id)).includes(d.id));
  const today = new Date().toISOString().slice(0, 10);
  const H = ({ n, t }: { n: number; t: string }) => <h3 className="mt-8 border-b pb-1 font-display text-lg font-bold">{n}. {t}</h3>;

  return (
    <AppShell title="Reports" actions={<button className="btn btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Save as PDF</button>}>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit space-y-3 print:hidden">
          <label className="block text-sm font-medium">Project<select className="field mt-1" value={pid} onChange={(e) => { setPid(e.target.value); setPicked(null); }}>{projects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label className="block text-sm font-medium">Company name<input className="field mt-1" value={company} onChange={(e) => setCompany(e.target.value)} /></label>
          <label className="block text-sm font-medium">Revision<input className="field mt-1" value={rev} onChange={(e) => setRev(e.target.value)} /></label>
          <div className="text-sm font-medium">Include defects</div>
          {pd.map((d) => (
            <label key={d.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={chosen.includes(d)} onChange={(e) => { const ids = chosen.map((x) => x.id); setPicked(e.target.checked ? [...ids, d.id] : ids.filter((i) => i !== d.id)); }} />{d.id} {d.type}</label>
          ))}
        </Card>
        {p && (
          <article className="rounded-lg border bg-card p-8 text-sm leading-relaxed print:border-0 print:p-0">
            <header className="border-b-4 border-accent pb-6">
              <div className="font-display text-sm font-bold uppercase tracking-widest text-accent">{company}</div>
              <h2 className="mt-6 font-display text-3xl font-extrabold">Concrete Condition Inspection Report</h2>
              <p className="mt-2 text-lg">{p.name}</p>
              <p className="mt-4 text-muted-foreground">Client: {p.client} · Date: {today} · Revision {rev}</p>
            </header>
            <H n={1} t="Executive summary" />
            <p className="mt-2">{chosen.length} defect(s) are included in this report; {chosen.filter((d) => d.severity === "High" || d.severity === "Critical").length} were assessed as High or Critical severity. Items requiring prompt action: {chosen.filter((d) => d.priority === "High").map((d) => d.id).join(", ") || "none"}.</p>
            <H n={2} t="Project information" />
            <p className="mt-2">{p.address} · {p.structureType}, constructed {p.constructionYear}. Inspected {p.inspectionDate} by {p.inspector}.</p>
            <H n={3} t="Inspection methodology" />
            <p className="mt-2">Visual inspection of accessible surfaces with dimensional measurement of observed defects. Unless stated otherwise, no intrusive testing or material sampling was performed.</p>
            <H n={4} t="Structure description" />
            <p className="mt-2">{p.notes || "—"}</p>
            <H n={5} t="Defect summary" />
            <table className="mt-2 w-full text-xs"><thead className="text-left text-muted-foreground"><tr><th className="py-1">ID</th><th>Location</th><th>Type</th><th>Severity</th><th>Priority</th></tr></thead>
              <tbody className="divide-y">{chosen.map((d) => <tr key={d.id}><td className="py-1 font-mono">{d.id}</td><td>{d.location}</td><td>{d.type}</td><td><Badge value={d.severity} /></td><td>{d.priority}</td></tr>)}</tbody></table>
            <H n={6} t="Detailed defect records & condition assessment" />
            {chosen.map((d) => (
              <div key={d.id} className="mt-3 break-inside-avoid rounded border p-3">
                <div className="font-semibold">{d.id} — {d.type} <Badge value={d.severity} /></div>
                <p>{d.structure} / {d.element}, {d.location}. {d.length}×{d.width}×{d.depth} cm ({area(d)} m²). Rebar exposed: {d.rebarExposed ? "yes" : "no"}; loose concrete: {d.looseConcrete ? "yes" : "no"}.</p>
                <p><em>Probable cause ({d.confidence} confidence, interpretation):</em> {d.causes.join(", ")}. {d.causeNotes}</p>
              </div>
            ))}
            <H n={7} t="Recommended actions" />
            <ul className="mt-2 list-inside list-disc">{chosen.map((d) => <li key={d.id}><strong>{d.id}</strong>: {d.actions.join(", ")} — {d.timeframe}</li>)}</ul>
            <H n={8} t="Limitations" />
            <p className="mt-2">This report records observations at the time of inspection and is limited to accessible areas. Probable causes are professional interpretations, not confirmed diagnoses. Software-generated scores are decision support only and do not constitute engineering certification. Structural safety decisions require review by a qualified structural engineer.</p>
            <H n={9} t="Inspector information" />
            <div className="mt-6 grid grid-cols-2 gap-8"><div className="border-t pt-2">Inspector: {p.inspector}</div><div className="border-t pt-2">Signature / date</div></div>
          </article>
        )}
      </div>
    </AppShell>
  );
}
