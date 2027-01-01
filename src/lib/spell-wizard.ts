import { z } from "zod";
import { SERVICES } from "@/lib/mystic-content";

export const WIZARD_SPELLS = SERVICES.flatMap((category) => category.offerings.map((offering, index) => ({
  id: `${category.slug}-${index}`,
  name: offering.name,
  description: offering.desc,
  category: category.title,
  slug: category.slug,
})));
export type WizardSpell = (typeof WIZARD_SPELLS)[number];
export const WIZARD_STARTERS = [
  { label: "Love & Relationships", text: "I would like help with love and relationships. Where should I begin?" },
  { label: "Life Path", text: "I am reflecting on my life path. What could help me find direction?" },
  { label: "Family & Future", text: "I would like to explore family and future. What would you suggest?" },
];
export const wizardRequestSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(2400) })).min(1).max(6),
});
export const wizardReplySchema = z.object({ message: z.string().trim().min(1).max(2400), spell_ids: z.array(z.string()).max(3) });
export const wizardHistorySchema = z.array(z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(z.object({ type: z.literal("text"), text: z.string().max(2400) })).max(1),
  metadata: z.object({ spellIds: z.array(z.string()).max(3), complete: z.boolean() }).optional(),
})).max(40);

export function groundedSpellCards(ids: string[], allowed = WIZARD_SPELLS) {
  return [...new Set(ids)].flatMap((id) => {
    const spell = allowed.find((item) => item.id === id);
    return spell ? [spell] : [];
  }).slice(0, 3);
}

/** Decode only the message string from an incrementally received strict JSON object. */
export function partialWizardMessage(json: string) {
  const match = /"message"\s*:\s*"/.exec(json);
  if (!match) return "";
  let text = "";
  const start = match.index + match[0].length;
  for (let index = start; index < json.length; index++) {
    const char = json[index];
    if (char === '"') break;
    if (char !== "\\") { text += char ?? ""; continue; }
    const escaped = json[++index];
    if (!escaped) break;
    if (escaped === "u") {
      const hex = json.slice(index + 1, index + 5);
      if (hex.length < 4 || !/^[0-9a-f]{4}$/i.test(hex)) break;
      text += String.fromCharCode(parseInt(hex, 16)); index += 4;
    } else {
      const escapes: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", '"': '"', "\\": "\\", "/": "/" };
      text += escapes[escaped] ?? escaped;
    }
  }
  return text;
}

export function cosineSimilarity(a: number[], b: number[]) {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0, aa = 0, bb = 0;
  for (let index = 0; index < a.length; index++) {
    const av = a[index] ?? 0, bv = b[index] ?? 0;
    dot += av * bv; aa += av * av; bb += bv * bv;
  }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}

export type WizardEvent =
  | { type: "text"; text: string }
  | { type: "done"; text: string; spellIds: string[] }
  | { type: "error"; error: string };