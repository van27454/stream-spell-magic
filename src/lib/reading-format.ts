import { z } from "zod";

const paragraph = z.string().trim().min(1).max(2400);

export const oracleResultSchema = z.object({
  main_message: paragraph,
  reflection: paragraph,
  next_step: paragraph,
  affirmation: paragraph,
  question: paragraph,
});

export const palmResultSchema = z.object({
  photo_status: z.enum(["clear", "unclear", "not_palm"]),
  observation: paragraph,
  reflection: z.string().trim().max(2400),
  next_step: paragraph,
});
export type PalmResult = z.infer<typeof palmResultSchema>;

export function formatOracleReading(result: z.infer<typeof oracleResultSchema>) {
  return `Your main message:\n${result.main_message}\n\nSymbolic reflection:\n${result.reflection}\n\nOne small step:\n${result.next_step}\n\nAffirmation:\n${result.affirmation}\n\nA question to reflect on:\n${result.question}`;
}

/** An unclear/non-palm photo never gets a symbolic interpretation, even if the model supplied one. */
export function formatPalmReading(result: PalmResult) {
  if (result.photo_status !== "clear") {
    return `Photo check:\n${result.photo_status === "not_palm" ? "I cannot identify a clearly visible open palm in this photo." : "The palm lines are not clear enough for a responsible reading."}\n\nHow to retake your photo:\nOpen one hand with your palm facing the camera. Use bright, even light, avoid shadows, and bring the camera close enough to show the lines in focus.\n\nReading limits:\nNo symbolic interpretation was made from this photo.`;
  }
  if (!result.reflection) throw new Error("Missing palm reflection");
  return `What is visible:\n${result.observation}\n\nWhat it could symbolize:\n${result.reflection}\n\nOne small step:\n${result.next_step}\n\nReading limits:\nPalmistry is not scientifically validated. Palm lines cannot establish your personality, health or future. This is a symbolic reflection, not a factual prediction.`;
}

export function readingSections(text: string) {
  const headings = new Set(["Your main message", "Symbolic reflection", "One small step", "Affirmation", "A question to reflect on", "Photo check", "How to retake your photo", "Reading limits", "What is visible", "What it could symbolize"]);
  const sections: { title: string; body: string }[] = [];
  for (const line of text.split(/\n/)) {
    const match = /^([^:]+):\s*(.*)$/.exec(line.trim());
    if (match?.[1] && headings.has(match[1])) {
      sections.push({ title: match[1], body: match[2] ?? "" });
    } else if (line.trim()) {
      const section = sections[sections.length - 1];
      if (section) section.body += `${section.body ? "\n" : ""}${line.trim()}`;
      else sections.push({ title: "Your reading", body: line.trim() });
    }
  }
  return sections;
}