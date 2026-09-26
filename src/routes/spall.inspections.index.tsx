import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, Badge, Card } from "@/components/AppShell";
import { useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/inspections/")({
  head: () => meta("Inspections", "All site inspections across projects, with status and defect counts."),
  component: Inspections,
});

function Inspections() {
  const { inspections, projects, defects } = useStore();
  return (
    <AppShell title="Inspections">
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="py-2">ID</th><th>Date</th><th>Project</th><th>Structure</th><th>Inspector</th><th>Defects</th><th>Status</th></tr></thead>
          <tbody className="divide-y">
            {[...inspections].sort((a, b) => b.date.localeCompare(a.date)).map((i) => (
              <tr key={i.id}>
                <td className="py-3 font-mono text-xs">{i.id}</td><td>{i.date}</td>
                <td><Link to="/spall/projects/$id" params={{ id: i.projectId }} className="hover:text-accent">{projects.find((p) => p.id === i.projectId)?.name}</Link></td>
                <td>{i.structure}</td><td>{i.inspector}</td>
                <td>{defects.filter((d) => d.inspectionId === i.id).length}</td><td><Badge value={i.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AppShell>
  );
}
