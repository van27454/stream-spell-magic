import { GatewayError, streamResponse, type ResponsesInputItem } from "@lovable.dev/ai-gateway";

export async function generateReading(options: {
  instructions: string;
  prompt: string;
  name: string;
  schema: Record<string, unknown>;
  image?: { base64: string; mediaType: string };
}) {
  const input: ResponsesInputItem[] = [{
    role: "user",
    content: options.image ? [
      { type: "input_text", text: options.prompt },
      { type: "input_image", image_url: `data:${options.image.mediaType};base64,${options.image.base64}`, detail: "high" },
    ] : options.prompt,
  }];
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: options.instructions,
    input,
    reasoning: { effort: "low", summary: "auto" },
    include: ["reasoning.encrypted_content"],
    text: { format: { type: "json_schema", name: options.name, strict: true, schema: options.schema } },
  });
  let text = "";
  let completed = false;
  let refused = false;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    if (event.type === "response.refusal.delta") refused = true;
    if (event.type === "response.completed") completed = event.response.status === "completed";
  }
  if (refused || !completed || !text.trim()) throw new Error("Reading not completed");
  return JSON.parse(text) as unknown;
}

export function readingFailure(error: unknown) {
  if (error instanceof GatewayError) {
    console.error("Reading unavailable", { code: error.code, status: error.httpStatus, ids: error.ids, outcome: error.outcome });
    if (error.remote?.code === "content_filter") return "This request could not be answered safely. Please choose a different reflection question.";
    if (error.code === "rate_limited") return "Readings are busy right now. Please wait a little before trying again.";
    if (error.code === "payment_required" || error.code === "permission_denied" || error.code === "authentication_error" || error.code === "configuration_error") return "Readings are temporarily unavailable. Please try again later.";
    if (error.outcome === "unknown") return "The reading could not be confirmed. Please check your saved readings before requesting another.";
  }
  return "Your reading could not be completed. Your question is still here; please try again when you are ready.";
}