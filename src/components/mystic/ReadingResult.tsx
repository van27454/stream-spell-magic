import { readingSections } from "@/lib/reading-format";

export function ReadingResult({ text }: { text: string }) {
  return <div className="space-y-5 border-t border-border/60 pt-5">
    {readingSections(text).map((section, index) => <section key={index} className={section.title === "Affirmation" ? "rounded-xl border border-gold/40 bg-gold/5 p-4" : ""}>
      <h3 className="font-display text-xl text-gold-soft">{section.title}</h3>
      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-foreground/90 sm:text-base">{section.body}</p>
    </section>)}
  </div>;
}