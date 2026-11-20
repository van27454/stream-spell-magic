import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const MAX_B64 = 6_000_000; // ~4.5 MB image

export const analyzeSpallPhoto = createServerFn({ method: "POST" })
  .validator((d) =>
    z.object({
      image: z.string().max(MAX_B64),
      mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
      note: z.string().trim().max(400).optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false as const, error: "Photo readings are unavailable right now." };
    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText } = await import("ai");
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });
    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        system:
          "You give a free first-look visual reading of a photo of concrete for possible spalling and related defects. Plain text, short sections with these labels on their own lines: 'What I can see:', 'Possible visual indicators:' (e.g. spalling, delamination, exposed or corroded reinforcement, rust staining, cracking, efflorescence — only what is visible, each with low/medium/high confidence), 'Suggested next steps:', 'Limits:'. Under 220 words. Never state the structure is safe or unsafe; say a photo cannot establish structural safety and recommend a qualified engineer on site for anything significant or if people could be at risk from falling concrete. If the photo does not show concrete, say so briefly.",
        messages: [{
          role: "user",
          content: [
            { type: "text", text: data.note ? `Visitor note: ${data.note}` : "Please give a first-look reading of this photo." },
            { type: "image", image: data.image, mediaType: data.mediaType },
          ],
        }],
        providerOptions: { openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] } },
      });
      const text = (await result.text).trim();
      if (!text) return { ok: false as const, error: "No reading could be made from this photo. Try a clearer photo." };
      return { ok: true as const, text };
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 429) return { ok: false as const, error: "Lots of photos right now. Please wait a moment and try again." };
      if (status === 402 || status === 403) return { ok: false as const, error: "Photo readings are temporarily unavailable." };
      console.error(e);
      return { ok: false as const, error: "Something went wrong. Please try again." };
    }
  });
