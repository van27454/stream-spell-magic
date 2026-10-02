import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const READING_COST = 1;

export const askOracle = createServerFn({ method: "POST" })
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
    const { data: left, error: spendErr } = await supabaseAdmin.rpc("spend_coins", { _user_id: context.userId, _amount: READING_COST, _reason: "Oracle reading" });
    if (spendErr) return { ok: false as const, error: "Could not check your wallet. Please try again." };
    if ((left as number) < 0) return { ok: false as const, error: "You are out of coins. Top up your wallet to ask again.", noCoins: true as const };
    const refund = () => supabaseAdmin.rpc("add_coins", { _user_id: context.userId, _amount: READING_COST, _reason: "Refund: reading failed" });
    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        system:
          "You are the Streamspell oracle: a warm, poetic guide offering symbolic reflection. Write a personal reading of 150-220 words in 3 short paragraphs, drawing on tarot, moon and star symbolism. End with one gentle reflective question. Never predict certain outcomes, never give medical, legal, financial or betting advice, never claim supernatural certainty. If the question involves self-harm, abuse or emergencies, kindly encourage contacting a qualified professional or emergency services instead. Plain text only, no headings.",
        prompt: `${data.sign ? `Sign: ${data.sign}\n` : ""}Question: ${data.question}`,
        providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
      });
      const text = (await result.text).trim();
      if (!text) { await refund(); return { ok: false as const, error: "The oracle could not answer that question. Please ask something else." }; }
      try {
        const { error } = await supabaseAdmin.from("oracle_readings").insert({ user_id: context.userId, question: data.question, sign: data.sign ?? null, reading: text });
        if (error) console.error("save reading failed", error.message);
      } catch (e) { console.error("save reading failed", e); }
      return { ok: true as const, text, coins: left as number };
    } catch (e) {
      await refund();
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 429) return { ok: false as const, error: "Many seekers are asking right now. Please wait a moment and try again." };
      if (status === 402 || status === 403) return { ok: false as const, error: "Readings are temporarily unavailable. Please try again later." };
      console.error(e);
      return { ok: false as const, error: "Something went wrong. Please try again." };
    }
  });
