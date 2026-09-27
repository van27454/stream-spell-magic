import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/mystic/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => seo("Privacy Policy", "How Streamspell collects, uses and protects your personal information."),
  component: () => (
    <TextPage
      eyebrow="Legal"
      title="Privacy Policy"
      sections={[
        ["What we collect", <p key="a">Your name, email address, booking details and anything you choose to share about your question.</p>],
        ["How we use it", <p key="b">Only to arrange and deliver your sessions, send the summaries and reminders you ask for, and reply to your messages. We never sell your information.</p>],
        ["Your choices", <p key="c">You can ask us to access, correct or delete your information at any time by writing to streamspell@pm.me.</p>],
      ]}
    />
  ),
});
