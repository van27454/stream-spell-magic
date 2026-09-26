import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { AppShell, Badge, Card } from "@/components/AppShell";
import { SEVERITIES, useStore } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/")({
  head: () => meta("Dashboard", "Overview of projects, inspections and concrete defects at a glance."),
  component: Dashboard,
});

const SEV_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

function count<T>(arr: T[], key: (t: T) => string | string[]) {
  const m: Record<string, number> = {};
  arr.forEach((a) => [key(a)].flat().forEach((k) => (m[k] = (m[k] ?? 0) + 1)));
  return Object.entries(m).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

function Dashboard() {
  const { projects, inspections, defects } = useStore();
  const open = defects.filter((d) => !["Repaired", "Closed"].includes(d.status));
  const highRisk = open.filter((d) => d.severity === "High" || d.severity === "Critical");
  const bySev = SEVERITIES.map((s) => ({ name: s, value: defects.filter((d) => d.severity === s).length }));
  const byMonth = Object.entries(
    defects.reduce<Record<string, { open: number; closed: number }>>((m, d) => {
      const k = d.observed.slice(0, 7);
      m[k] ??= { open: 0, closed: 0 };
      if (["Repaired", "Closed"].includes(d.status)) m[k].closed++;
      else m[k].open++;
      return m;
    }, {}),
  ).sort().map(([month, v]) => ({ month, ...v }));

  const stats = [
    { label: "Total projects", value: projects.length },
    { label: "Active inspections", value: inspections.filter((i) => i.status !== "Completed").length },
    { label: "Open defects", value: open.length },
    { label: "High-risk defects", value: highRisk.length, alert: true },
  ];

  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className={s.alert ? "border-accent/40" : ""}>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className={`mt-2 font-display text-4xl font-bold ${s.alert ? "text-accent" : ""}`}>{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-display font-bold">Defects by severity</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={bySev} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                  {bySev.map((_, i) => <Cell key={i} fill={SEV_COLORS[i]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="font-display font-bold">Defects by probable cause</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={count(defects, (d) => d.causes)} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} fontSize={12} />
                <YAxis type="category" dataKey="name" width={140} fontSize={11} />
                <Tooltip /><Bar dataKey="value" fill="var(--chart-3)" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="font-display font-bold">Defects by component</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={count(defects, (d) => d.element)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} />
                <Tooltip /><Bar dataKey="value" fill="var(--chart-5)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h2 className="font-display font-bold">Defect status over time</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={byMonth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} />
                <Tooltip /><Legend />
                <Line dataKey="open" stroke="var(--chart-4)" strokeWidth={2} />
                <Line dataKey="closed" stroke="var(--chart-1)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-display font-bold">Recently inspected structures</h2>
          <ul className="mt-3 divide-y">
            {[...projects].sort((a, b) => b.inspectionDate.localeCompare(a.inspectionDate)).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <Link to="/spall/projects/$id" params={{ id: p.id }} className="min-w-0">
                  <div className="truncate font-medium hover:text-accent">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.structureType} · {p.inspectionDate}</div>
                </Link>
                <Badge value={p.status} />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-display font-bold">High-risk defects requiring attention</h2>
          <ul className="mt-3 divide-y">
            {highRisk.length === 0 && <li className="py-6 text-sm text-muted-foreground">No open high-risk defects.</li>}
            {highRisk.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <Link to="/spall/defects/$id" params={{ id: d.id }} className="min-w-0">
                  <div className="truncate font-medium hover:text-accent"><span className="font-mono text-xs text-muted-foreground">{d.id}</span> {d.type}</div>
                  <div className="truncate text-xs text-muted-foreground">{d.location} · {d.timeframe}</div>
                </Link>
                <Badge value={d.severity} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AppShell>
  );
}
