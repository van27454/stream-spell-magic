import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/mystic/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => seo("Terms of Service", "The terms that apply when you book sessions or join a Streamspell membership."),
  component: () => (
    <TextPage
      eyebrow="Legal"
      title="Terms of Service"
      sections={[
        ["Nature of services", <p key="a">Services are offered for entertainment, reflection, cultural and personal-belief purposes. No result is guaranteed, and services do not replace medical, psychological, legal, financial or other professional advice.</p>],
        ["Bookings & cancellations", <p key="b">Sessions can be rescheduled or cancelled free of charge up to 24 hours in advance. Within 24 hours, a session may be moved once.</p>],
        ["Membership", <p key="c">Memberships renew monthly and can be cancelled at any time; access continues until the end of the paid period.</p>],
        ["Age", <p key="d">You must be 18 or older to book a session.</p>],
      ]}
    />
  ),
});
