import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell, Card } from "@/components/AppShell";
import { actions } from "@/lib/store";
import { meta } from "@/lib/meta";

export const Route = createFileRoute("/spall/settings")({
  head: () => meta("Settings", "Workspace settings and contact information for Streamspell."),
  component: Settings,
});

function Settings() {
  return (
    <AppShell title="Settings">
      <div className="grid max-w-3xl gap-4">
        <Card>
          <h2 className="font-display font-bold">Contact</h2>
          <p className="mt-2 text-sm">Questions or feedback: <a href="mailto:streamspell@pm.me" className="font-semibold text-accent underline">streamspell@pm.me</a></p>
        </Card>
        <Card>
          <h2 className="font-display font-bold">Sample data</h2>
          <p className="mt-2 text-sm text-muted-foreground">Data is currently saved in this browser. Reset to restore the demo projects.</p>
          <button className="btn mt-3" onClick={() => { if (confirm("Reset all data to the demo set?")) { actions.reset(); toast.success("Data reset"); } }}>Reset demo data</button>
        </Card>
      </div>
    </AppShell>
  );
}
