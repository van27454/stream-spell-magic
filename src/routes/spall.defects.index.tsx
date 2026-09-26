import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, ArrowUpDown } from "lucide-react";
import { AppShell, Badge, Card } from "@/components/AppShell";
import { SEVERITIES, STATUSES, useStore, type Defect } from "@/lib/store";
import { downloadCsv, meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/defects/")({
  head: () => meta("Defect Register", "Searchable, filterable register of all recorded concrete defects."),
  component: Register,
});

const sevRank = { Low: 1, Moderate: 2, High: 3, Critical: 4 };
type SortKey = "id" | "severity" | "location" | "status";

function Register() {
  const { defects } = useStore();
  const [q, setQ] = useState("");
  const [sev, setSev] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<{ k: SortKey; asc: boolean }>({ k: "severity", asc: false });

  const rows = useMemo(() => {
    const s = q.toLowerCase();
    return defects
      .filter((d) => (!sev || d.severity === sev) && (!status || d.status === status) && [d.id, d.location, d.type, d.causes.join(" ")].join(" ").toLowerCase().includes(s))
      .sort((a, b) => {
        const v = sort.k === "severity" ? sevRank[a.severity] - sevRank[b.severity] : String(a[sort.k]).localeCompare(String(b[sort.k]));
        return sort.asc ? v : -v;
      });
  }, [defects, q, sev, status, sort]);

  const exportCsv = () =>
    downloadCsv("defect-register.csv", [
      ["ID", "Project", "Location", "Type", "Severity", "Dimensions (cm)", "Causes", "Status", "Priority"],
      ...rows.map((d: Defect) => [d.id, d.projectId, d.location, d.type, d.severity, `${d.length}×${d.width}×${d.depth}`, d.causes.join("; "), d.status, d.priority]),
    ]);

  const Th = ({ k, children }: { k: SortKey; children: string }) => (
    <th><button className="inline-flex items-center gap-1 uppercase" onClick={() => setSort({ k, asc: sort.k === k ? !sort.asc : true })}>{children}<ArrowUpDown className="h-3 w-3" /></button></th>
  );

  return (
    <AppShell title="Defect Register" actions={<button className="btn" onClick={exportCsv}><Download className="h-4 w-4" /> CSV</button>}>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px_180px]">
        <input className="field" placeholder="Search ID, location, type, cause…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field" value={sev} onChange={(e) => setSev(e.target.value)}><option value="">All severities</option>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</select>
        <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs tracking-wider text-muted-foreground">
            <tr className="[&>th]:px-4 [&>th]:py-3"><Th k="id">ID</Th><Th k="location">Location</Th><th>TYPE</th><Th k="severity">Severity</Th><th>DIMENSIONS</th><th>CAUSE</th><Th k="status">Status</Th><th>PRIORITY</th></tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((d) => (
              <tr key={d.id} className="hover:bg-muted/40 [&>td]:px-4 [&>td]:py-3">
                <td className="font-mono"><Link to="/spall/defects/$id" params={{ id: d.id }} className="font-semibold text-accent hover:underline">{d.id}</Link></td>
                <td>{d.location}</td><td>{d.type}</td><td><Badge value={d.severity} /></td>
                <td className="font-mono text-xs">{d.length}×{d.width}×{d.depth} cm</td>
                <td className="max-w-[200px] truncate">{d.causes.join(", ")}</td><td>{d.status}</td><td><Badge value={d.priority} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No defects match these filters.</p>}
      </Card>
    </AppShell>
  );
}
