import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Badge, Card } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/projects/$id")({
  head: ({ params }) => meta(`Project ${params.id}`, "Project overview with structures, inspections and defect register."),
  component: ProjectPage,
});

function ProjectPage() {
  const { id } = Route.useParams();
  const { projects, inspections, defects } = useStore();
  const p = projects.find((x) => x.id === id);
  if (!p) return <AppShell title="Project not found"><p className="text-muted-foreground">No project with ID {id}. <Link to="/spall/projects" className="text-accent underline">Back to projects</Link></p></AppShell>;
  const ds = defects.filter((d) => d.projectId === id);
  const ins = inspections.filter((i) => i.projectId === id);
  const elements = [...new Set(ds.map((d) => `${d.structure} — ${d.element}`))];

  return (
    <AppShell title={p.name}>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="font-display font-bold">Project information</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            {[["Client", p.client], ["Site address", p.address], ["Structure type", p.structureType], ["Construction year", p.constructionYear], ["Inspection date", p.inspectionDate], ["Engineer / inspector", p.inspector]].map(([k, v]) => (
              <div key={k}><dt className="text-xs uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>
            ))}
          </dl>
          {p.notes && <p className="mt-4 border-t pt-3 text-sm">{p.notes}</p>}
        </Card>
        <Card>
          <h2 className="font-display font-bold">Structures / components</h2>
          <ul className="mt-3 space-y-2 text-sm">{elements.length ? elements.map((e) => <li key={e} className="rounded bg-muted px-3 py-2">{e}</li>) : <li className="text-muted-foreground">None recorded yet.</li>}</ul>
          <h2 className="mt-6 font-display font-bold">Inspections</h2>
          <ul className="mt-3 space-y-2 text-sm">{ins.map((i) => <li key={i.id} className="flex justify-between gap-2"><span>{i.date} · {i.structure}</span><Badge value={i.status} /></li>)}</ul>
        </Card>
      </div>
      <Card className="mt-4 overflow-x-auto">
        <h2 className="font-display font-bold">Defect register</h2>
        <table className="mt-3 w-full min-w-[600px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="py-2">ID</th><th>Location</th><th>Type</th><th>Severity</th><th>Status</th></tr></thead>
          <tbody className="divide-y">
            {ds.map((d) => (
              <tr key={d.id}><td className="py-2 font-mono"><Link to="/spall/defects/$id" params={{ id: d.id }} className="text-accent hover:underline">{d.id}</Link></td><td>{d.location}</td><td>{d.type}</td><td><Badge value={d.severity} /></td><td>{d.status}</td></tr>
            ))}
          </tbody>
        </table>
        {ds.length === 0 && <p className="py-6 text-sm text-muted-foreground">No defects recorded for this project.</p>}
      </Card>
    </AppShell>
  );
}
