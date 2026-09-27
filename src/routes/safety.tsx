import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/mystic/TextPage";
import { SAFETY_NOTICES } from "@/lib/mystic-content";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/safety")({
  head: () => seo("Responsible Spiritual Practice", "Streamspell's commitments to honest, responsible spiritual practice, and the limits of what readings can offer."),
  component: () => (
    <TextPage
      eyebrow="Trust & safety"
      title="Responsible Spiritual Practice"
      intro="Please read these notices before booking any reading or ritual."
      sections={[
        ["Important notices", <ul key="n" className="space-y-3">{SAFETY_NOTICES.map((n) => <li key={n} className="border-l-2 border-gold pl-4 text-base text-foreground">{n}</li>)}</ul>],
        ["Our honesty commitments", <p key="h">We do not publish fabricated testimonials, fake reviews, fake certifications, or claims of supernatural evidence. Any client words we share are published only with written consent.</p>],
        ["If you are struggling", <p key="s">If you are in crisis or thinking about harming yourself, please contact your local emergency number or a crisis line right away. A reading is not the right support in that moment.</p>],
      ]}
    />
  ),
});
