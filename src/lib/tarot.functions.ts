import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { READING_COST } from "@/lib/oracle-ai.functions";
import type { Json } from "@/integrations/supabase/types";

export interface TarotCard {
  numeral: string;
  name: string;
  glyph: string;
  position: string;
  orientation: "upright" | "reversed";
}

const MAJOR_ARCANA: Omit<TarotCard, "position" | "orientation">[] = [
  { name: "The Fool", numeral: "0", glyph: "✶" },
  { name: "The Magician", numeral: "I", glyph: "☿" },
  { name: "The High Priestess", numeral: "II", glyph: "☽" },
  { name: "The Empress", numeral: "III", glyph: "♀" },
  { name: "The Emperor", numeral: "IV", glyph: "♂" },
  { name: "The Hierophant", numeral: "V", glyph: "♉" },
  { name: "The Lovers", numeral: "VI", glyph: "♊" },
  { name: "The Chariot", numeral: "VII", glyph: "♋" },
  { name: "Strength", numeral: "VIII", glyph: "♌" },
  { name: "The Hermit", numeral: "IX", glyph: "♍" },
  { name: "Wheel of Fortune", numeral: "X", glyph: "♃" },
  { name: "Justice", numeral: "XI", glyph: "♎" },
  { name: "The Hanged Man", numeral: "XII", glyph: "♓" },
  { name: "Death", numeral: "XIII", glyph: "♏" },
  { name: "Temperance", numeral: "XIV", glyph: "♐" },
  { name: "The Devil", numeral: "XV", glyph: "♑" },
  { name: "The Tower", numeral: "XVI", glyph: "⚡" },
  { name: "The Star", numeral: "XVII", glyph: "★" },
  { name: "The Moon", numeral: "XVIII", glyph: "☾" },
  { name: "The Sun", numeral: "XIX", glyph: "☉" },
  { name: "Judgement", numeral: "XX", glyph: "♇" },
  { name: "The World", numeral: "XXI", glyph: "✵" },
];

const POSITIONS = ["Past", "Present", "The path ahead"] as const;

export const askTarot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) => z.object({ question: z.string().trim().min(5).max(500), sign: z.string().max(20).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false as const, error: "The oracle is resting right now. Please try again later." };
    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText } = await import("ai");
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: left, error: spendErr } = await supabaseAdmin.rpc("spend_coins", { _user_id: context.userId, _amount: READING_COST, _reason: "Tarot card reading" });
    if (spendErr) return { ok: false as const, error: "Could not check your wallet. Please try again." };
    if ((left as number) < 0) return { ok: false as const, error: "You are out of coins. Top up your wallet to ask again.", noCoins: true as const };
    const refund = () => supabaseAdmin.rpc("add_coins", { _user_id: context.userId, _amount: READING_COST, _reason: "Refund: card reading failed" });

    const picked: number[] = [];
    while (picked.length < POSITIONS.length) {
      const i = Math.floor(Math.random() * MAJOR_ARCANA.length);
      if (!picked.includes(i)) picked.push(i);
    }
    const cards: TarotCard[] = picked.map((i, idx) => ({
      ...MAJOR_ARCANA[i]!,
      position: POSITIONS[idx]!,
      orientation: Math.random() < 0.35 ? ("reversed" as const) : ("upright" as const),
    }));

    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        system:
          "You are the Streamspell tarot reader: a warm, poetic guide offering symbolic reflection. Write a personal three-card reading of 170-240 words in 3 short paragraphs — one paragraph per card, in the order given — weaving each card's traditional symbolism with the seeker's question. A reversed card points to blocked, inner or delayed aspects of the card's theme. End with one gentle reflective question. Never predict certain outcomes, never give medical, legal, financial or betting advice, never claim supernatural certainty. If the question involves self-harm, abuse or emergencies, kindly encourage contacting a qualified professional or emergency services instead. Plain text only, no headings.",
        prompt: `${data.sign ? `Sign: ${data.sign}\n` : ""}Question: ${data.question}\nCards drawn: ${cards.map((c) => `${c.position}: ${c.name} (${c.orientation})`).join("; ")}`,
        providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
      });
      const text = (await result.text).trim();
      if (!text) { await refund(); return { ok: false as const, error: "The cards fell silent. Please draw again." }; }
      try {
        const { error } = await supabaseAdmin.from("oracle_readings").insert({ user_id: context.userId, question: data.question, sign: data.sign ?? null, reading: text, kind: "tarot", cards: cards as unknown as Json });
        if (error) console.error("save reading failed", error.message);
      } catch (e) { console.error("save reading failed", e); }
      return { ok: true as const, text, cards, coins: left as number };
    } catch (e) {
      await refund();
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 429) return { ok: false as const, error: "Many seekers are asking right now. Please wait a moment and try again." };
      if (status === 402 || status === 403) return { ok: false as const, error: "Readings are temporarily unavailable. Please try again later." };
      console.error(e);
      return { ok: false as const, error: "Something went wrong. Please try again." };
    }
  });
