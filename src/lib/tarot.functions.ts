import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { READING_COST } from "@/lib/oracle-ai.functions";
import type { Json } from "@/integrations/supabase/types";

export interface TarotCard {
  numeral: string;
  name: string;
  glyph: string;
  keywords: string;
  position: string;
  orientation: "upright" | "reversed";
}

export type SpreadId = "one" | "three" | "five";

export const SPREADS: Record<SpreadId, { label: string; positions: string[]; blurb: string }> = {
  one: {
    label: "Single card",
    blurb: "One card for daily guidance — a quiet focus for the day ahead.",
    positions: ["Your guidance"],
  },
  three: {
    label: "Past · Present · Path",
    blurb: "Three cards — where you have been, where you stand, and the path ahead.",
    positions: ["Past", "Present", "The path ahead"],
  },
  five: {
    label: "Crossroads",
    blurb: "Five cards for a deeper look — situation, challenge, advice, hidden influence and where it leads.",
    positions: ["The situation", "The challenge", "The advice", "The hidden influence", "Where it leads"],
  },
};

const MAJOR_ARCANA: Omit<TarotCard, "position" | "orientation">[] = [
  { name: "The Fool", numeral: "0", glyph: "✶", keywords: "Beginnings, trust, leap" },
  { name: "The Magician", numeral: "I", glyph: "☿", keywords: "Will, skill, action" },
  { name: "The High Priestess", numeral: "II", glyph: "☽", keywords: "Intuition, mystery, stillness" },
  { name: "The Empress", numeral: "III", glyph: "♀", keywords: "Nurture, abundance, creativity" },
  { name: "The Emperor", numeral: "IV", glyph: "♂", keywords: "Structure, authority, stability" },
  { name: "The Hierophant", numeral: "V", glyph: "♉", keywords: "Tradition, guidance, belonging" },
  { name: "The Lovers", numeral: "VI", glyph: "♊", keywords: "Union, choice, harmony" },
  { name: "The Chariot", numeral: "VII", glyph: "♋", keywords: "Drive, focus, victory" },
  { name: "Strength", numeral: "VIII", glyph: "♌", keywords: "Courage, patience, gentle power" },
  { name: "The Hermit", numeral: "IX", glyph: "♍", keywords: "Solitude, search, inner light" },
  { name: "Wheel of Fortune", numeral: "X", glyph: "♃", keywords: "Cycles, change, turning point" },
  { name: "Justice", numeral: "XI", glyph: "♎", keywords: "Truth, balance, accountability" },
  { name: "The Hanged Man", numeral: "XII", glyph: "♓", keywords: "Pause, surrender, new perspective" },
  { name: "Death", numeral: "XIII", glyph: "♏", keywords: "Ending, release, transformation" },
  { name: "Temperance", numeral: "XIV", glyph: "♐", keywords: "Moderation, alchemy, flow" },
  { name: "The Devil", numeral: "XV", glyph: "♑", keywords: "Attachment, shadow, temptation" },
  { name: "The Tower", numeral: "XVI", glyph: "⚡", keywords: "Upheaval, revelation, collapse" },
  { name: "The Star", numeral: "XVII", glyph: "★", keywords: "Hope, renewal, inspiration" },
  { name: "The Moon", numeral: "XVIII", glyph: "☾", keywords: "Dreams, uncertainty, the unseen" },
  { name: "The Sun", numeral: "XIX", glyph: "☉", keywords: "Joy, clarity, vitality" },
  { name: "Judgement", numeral: "XX", glyph: "♇", keywords: "Awakening, reckoning, calling" },
  { name: "The World", numeral: "XXI", glyph: "✵", keywords: "Completion, wholeness, arrival" },
];

const SUITS = [
  { suit: "Wands", glyph: "🜂", kw: ["Spark, inspiration, new venture", "Planning, choice, horizons", "Expansion, foresight, momentum", "Celebration, home, milestone", "Friction, rivalry, testing", "Recognition, success, confidence", "Defiance, standing ground, conviction", "Speed, movement, news", "Resilience, persistence, guarding", "Burden, responsibility, effort", "Curiosity, enthusiasm, discovery", "Adventure, passion, haste", "Warmth, courage, magnetism", "Vision, leadership, boldness"] },
  { suit: "Cups", glyph: "🜄", kw: ["New feeling, love, openness", "Partnership, mutual care, bond", "Friendship, joy, community", "Apathy, contemplation, reevaluation", "Loss, grief, what remains", "Nostalgia, innocence, memory", "Choices, fantasy, illusion", "Walking away, seeking deeper meaning", "Contentment, wishes, gratitude", "Harmony, family, fulfilment", "Sensitivity, creative message, wonder", "Romance, idealism, invitation", "Compassion, intuition, emotional depth", "Emotional balance, calm, diplomacy"] },
  { suit: "Swords", glyph: "🜁", kw: ["Clarity, truth, breakthrough", "Stalemate, difficult choice, truce", "Heartache, sorrow, honesty", "Rest, recovery, retreat", "Conflict, tension, hollow victory", "Transition, moving on, calmer waters", "Strategy, stealth, evasion", "Restriction, feeling trapped, perspective", "Worry, anxiety, sleepless thoughts", "Ending, rock bottom, release", "Curiosity, vigilance, new ideas", "Ambition, directness, haste", "Perception, independence, clear boundaries", "Intellect, authority, fairness"] },
  { suit: "Pentacles", glyph: "🜃", kw: ["Opportunity, grounding, seed", "Balance, juggling, adaptability", "Teamwork, craft, learning", "Security, holding on, control", "Hardship, isolation, seeking help", "Generosity, sharing, giving and receiving", "Patience, long-term growth, investment", "Diligence, mastery, practice", "Self-sufficiency, comfort, refinement", "Legacy, family, lasting foundations", "Study, ambition, new skill", "Routine, reliability, steady progress", "Nurture, practicality, resourcefulness", "Abundance, stewardship, discipline"] },
] as const;
const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
const RANK_NUM = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "P", "Kn", "Q", "K"];
const MINOR_ARCANA: Omit<TarotCard, "position" | "orientation">[] = SUITS.flatMap((s) =>
  RANKS.map((r, i) => ({ name: `${r} of ${s.suit}`, numeral: RANK_NUM[i]!, glyph: s.glyph, keywords: s.kw[i]! })),
);
const FULL_DECK = [...MAJOR_ARCANA, ...MINOR_ARCANA];
export const DECK_SIZE = 78;

export const askTarot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d) =>
    z
      .object({
        question: z.string().trim().min(5).max(500),
        sign: z.string().max(20).optional(),
        spread: z.enum(["one", "three", "five"]).default("three"),
      })
      .parse(d),
  )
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

    const spread = SPREADS[data.spread];
    const picked: number[] = [];
    while (picked.length < spread.positions.length) {
      const i = Math.floor(Math.random() * FULL_DECK.length);
      if (!picked.includes(i)) picked.push(i);
    }
    const cards: TarotCard[] = picked.map((i, idx) => ({
      ...FULL_DECK[i]!,
      position: spread.positions[idx]!,
      orientation: Math.random() < 0.35 ? ("reversed" as const) : ("upright" as const),
    }));

    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        system: `You are the Streamspell tarot reader: a warm, poetic guide offering symbolic reflection. Write a personal ${cards.length}-card reading of ${cards.length === 1 ? "90-140" : cards.length === 3 ? "170-240" : "240-320"} words in ${cards.length} short paragraph${cards.length > 1 ? "s" : ""} — one paragraph per card, in the order given — weaving each card's traditional symbolism with the seeker's question. Cards may come from the Major Arcana (life themes) or the Minor Arcana (Wands = drive and creativity, Cups = feelings and relationships, Swords = thoughts and conflict, Pentacles = work, body and resources). A reversed card points to blocked, inner or delayed aspects of the card's theme. End with one gentle reflective question. Never predict certain outcomes, never give medical, legal, financial or betting advice, never claim supernatural certainty. If the question involves self-harm, abuse or emergencies, kindly encourage contacting a qualified professional or emergency services instead. Plain text only, no headings.`,
        prompt: `${data.sign ? `Sign: ${data.sign}\n` : ""}Question: ${data.question}\nSpread: ${spread.label}\nCards drawn: ${cards.map((c) => `${c.position}: ${c.name} (${c.orientation})`).join("; ")}`,
        providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
      });
      const text = (await result.text).trim();
      if (!text) { await refund(); return { ok: false as const, error: "The cards fell silent. Please draw again." }; }
      try {
        const { error } = await supabaseAdmin.from("oracle_readings").insert({ user_id: context.userId, question: data.question, sign: data.sign ?? null, reading: text, kind: "tarot", cards: cards as unknown as Json });
        if (error) console.error("save reading failed", error.message);
      } catch (e) { console.error("save reading failed", e); }
      return { ok: true as const, text, cards, spread: data.spread, coins: left as number };
    } catch (e) {
      await refund();
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 429) return { ok: false as const, error: "Many seekers are asking right now. Please wait a moment and try again." };
      if (status === 402 || status === 403) return { ok: false as const, error: "Readings are temporarily unavailable. Please try again later." };
      console.error(e);
      return { ok: false as const, error: "Something went wrong. Please try again." };
    }
  });
