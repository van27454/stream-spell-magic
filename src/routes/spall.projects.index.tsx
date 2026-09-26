import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Badge, Card } from "@/components/AppShell";
import { actions, STRUCTURES, useStore, type Project } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/projects/")({
  head: () => meta("Projects", "Create and manage concrete inspection projects and clients."),
  component: Projects,
});

const empty: Omit<Project, "id"> = { name: "", client: "", address: "", structureType: "Parking garage", constructionYear: 1990, inspectionDate: new Date().toISOString().slice(0, 10), inspector: "", status: "Active", notes: "" };

function Projects() {
  const { projects, defects } = useStore();
  const [form, setForm] = useState<Omit<Project, "id"> | null>(null);

  const save = () => {
    if (!form?.name.trim() || !form.client.trim()) { toast.error("Project name and client are required."); return; }
    if (form.constructionYear < 1850 || form.constructionYear > 2100) { toast.error("Enter a valid construction year."); return; }
    actions.addProject(form);
    toast.success("Project created");
    setForm(null);
  };

  return (
    <AppShell title="Projects" actions={<button className="btn btn-primary" onClick={() => setForm(empty)}><Plus className="h-4 w-4" /> New project</button>}>
      {form && (
        <Card className="mb-6">
          <h2 className="font-display font-bold">New project</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {([["name", "Project name *"], ["client", "Client *"], ["address", "Site address"], ["inspector", "Engineer / inspector"]] as const).map(([k, l]) => (
              <label key={k} className="text-sm font-medium">{l}<input className="field mt-1" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>
            ))}
            <label className="text-sm font-medium">Structure type
              <select className="field mt-1" value={form.structureType} onChange={(e) => setForm({ ...form, structureType: e.target.value })}>{STRUCTURES.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label className="text-sm font-medium">Construction year<input type="number" className="field mt-1" value={form.constructionYear} onChange={(e) => setForm({ ...form, constructionYear: +e.target.value })} /></label>
            <label className="text-sm font-medium">Inspection date<input type="date" className="field mt-1" value={form.inspectionDate} onChange={(e) => setForm({ ...form, inspectionDate: e.target.value })} /></label>
            <label className="text-sm font-medium">Status
              <select className="field mt-1" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Project["status"] })}>{["Active", "On hold", "Completed"].map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label className="text-sm font-medium sm:col-span-2">Notes<textarea className="field mt-1" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          </div>
          <div className="mt-4 flex gap-2"><button className="btn btn-primary" onClick={save}>Save project</button><button className="btn" onClick={() => setForm(null)}>Cancel</button></div>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => {
          const ds = defects.filter((d) => d.projectId === p.id);
          return (
            <Link key={p.id} to="/spall/projects/$id" params={{ id: p.id }} className="rounded-lg border bg-card p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">{p.id}</span><Badge value={p.status} />
              </div>
              <h3 className="mt-2 font-display text-lg font-bold leading-snug">{p.name}</h3>
              <p className="text-sm text-muted-foreground">{p.client}</p>
              <div className="mt-4 flex gap-4 border-t pt-3 text-xs text-muted-foreground">
                <span>{p.structureType}</span><span>Built {p.constructionYear}</span>
                <span className="ml-auto font-semibold text-foreground">{ds.length} defects</span>
              </div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
