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
          <h2 className="font-display font-bold">Inspection workspace</h2>
          <p className="mt-2 text-sm text-muted-foreground">Signed-in projects, inspections and defects are saved privately to your account. Concrete photo readings remain in your saved readings history.</p>
          <button className="btn mt-3" onClick={() => { if (confirm("Clear all projects, inspections and defects? Saved photo readings will remain.")) { actions.reset(); toast.success("Workspace cleared"); } }}>Clear workspace</button>
        </Card>
      </div>
    </AppShell>
  );
}
