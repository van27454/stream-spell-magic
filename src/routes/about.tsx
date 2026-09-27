import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/mystic/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("About Streamspell", "Streamspell is a spiritual consultation studio offering readings and rituals rooted in honesty, care and personal reflection."),
  component: () => (
    <TextPage
      eyebrow="About"
      title="A studio for reflection and ritual"
      intro="Streamspell began with a simple belief: that ancient symbolic practices can offer comfort and clarity when they are shared honestly."
      sections={[
        ["Our approach", <p key="a">We treat tarot, astrology, numerology and ritual as languages of reflection. They help you slow down, notice patterns and name what matters — while the choices remain yours.</p>],
        ["What we will never do", <p key="b">We never promise outcomes, invent reviews or claim supernatural proof. We will never pressure you to book more sessions, and we will always point you to qualified professionals when a question needs one.</p>],
        ["Who we serve", <p key="c">People at crossroads in love, work, family and purpose — whether you practise daily or are curious for the first time.</p>],
      ]}
    />
  ),
});
