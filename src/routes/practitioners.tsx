import { createFileRoute } from "@tanstack/react-router";
import { TextPage } from "@/components/mystic/TextPage";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/practitioners")({
  head: () => seo("Our Practitioners", "Meet the standards every Streamspell practitioner follows for ethical, caring spiritual consultations."),
  component: () => (
    <TextPage
      eyebrow="Practitioners"
      title="The hands that hold the candle"
      intro="Every practitioner who reads with Streamspell commits to the same standards of care."
      sections={[
        ["Honest practice", <p key="a">Practitioners describe their experience and traditions truthfully. We do not display certifications we cannot verify.</p>],
        ["Listening first", <p key="b">Each session begins with your question, in your words. Readings are offered as perspectives, never verdicts.</p>],
        ["Knowing the limits", <p key="c">When a question touches health, addiction, fertility, money or law, practitioners gently encourage you to seek a qualified professional.</p>],
        ["Confidentiality", <p key="d">What you share stays between you and your practitioner.</p>],
      ]}
    />
  ),
});
