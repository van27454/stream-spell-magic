import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, Card } from "@/components/AppShell";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/standards")({
  head: () => meta("Standards & Guidance", "Reference library of concrete inspection and repair standards."),
  component: Standards,
});

const REFS = [
  { name: "EN 1504 (series)", org: "CEN", kind: "Standard", topic: "Repair & protection", note: "Products and systems for the protection and repair of concrete structures. Part 9 covers general principles." },
  { name: "ACI 562", org: "American Concrete Institute", kind: "Code", topic: "Assessment & repair", note: "Assessment, repair and rehabilitation of existing concrete structures." },
  { name: "ACI 364.1R", org: "American Concrete Institute", kind: "Guide", topic: "Assessment", note: "Guide for assessment of concrete structures before rehabilitation." },
  { name: "ACI 201.1R", org: "American Concrete Institute", kind: "Guide", topic: "Visual inspection", note: "Guide for conducting a visual inspection of concrete in service." },
  { name: "ICRI 310.1R", org: "International Concrete Repair Institute", kind: "Guide", topic: "Surface preparation", note: "Surface preparation for repair of deteriorated concrete resulting from reinforcing steel corrosion." },
  { name: "ASTM C876", org: "ASTM International", kind: "Test method", topic: "Corrosion", note: "Corrosion potentials of uncoated reinforcing steel in concrete (half-cell)." },
  { name: "ASTM D4580", org: "ASTM International", kind: "Practice", topic: "Delamination", note: "Measuring delaminations in concrete bridge decks by sounding." },
];

function Standards() {
  const [q, setQ] = useState("");
  const rows = REFS.filter((r) => Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()));
  return (
    <AppShell title="Standards & Guidance">
      <p className="mb-4 max-w-3xl rounded-md border bg-card p-3 text-sm text-muted-foreground">Summaries below are general descriptions only, not official requirements. Always consult the current edition from the issuing organization and the codes adopted in your jurisdiction.</p>
      <input className="field mb-4 max-w-md" placeholder="Search standards…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.name}>
            <div className="flex items-start justify-between gap-2"><h3 className="font-display text-lg font-bold">{r.name}</h3><span className="rounded bg-muted px-2 py-0.5 text-xs">{r.kind}</span></div>
            <p className="text-xs text-muted-foreground">{r.org} · {r.topic} · refer to current edition</p>
            <p className="mt-2 text-sm">{r.note}</p>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
