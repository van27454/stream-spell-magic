import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/spell-wizard")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleSpellWizard } = await import("@/lib/spell-wizard.server");
        return handleSpellWizard(request);
      },
    },
  },
});