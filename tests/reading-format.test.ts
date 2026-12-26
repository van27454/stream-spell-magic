import { expect, test } from "bun:test";
import { formatPalmReading, oracleResultSchema, palmResultSchema } from "../src/lib/reading-format";

test("unclear palm photos cannot return a symbolic interpretation", () => {
  const text = formatPalmReading({ photo_status: "unclear", observation: "MODEL_OBSERVATION", reflection: "UNSUPPORTED_SYMBOLISM", next_step: "MODEL_STEP" });
  expect(text).not.toContain("UNSUPPORTED_SYMBOLISM");
  expect(text).not.toContain("MODEL_OBSERVATION");
});

test("non-palm photos cannot return a symbolic interpretation", () => {
  const text = formatPalmReading({ photo_status: "not_palm", observation: "MODEL_OBSERVATION", reflection: "UNSUPPORTED_SYMBOLISM", next_step: "MODEL_STEP" });
  expect(text).not.toContain("UNSUPPORTED_SYMBOLISM");
  expect(text).not.toContain("MODEL_OBSERVATION");
});

test("a clear palm result requires both observation and interpretation", () => {
  expect(palmResultSchema.safeParse({ photo_status: "clear", observation: "", reflection: "reflection", next_step: "step" }).success).toBe(false);
  expect(() => formatPalmReading({ photo_status: "clear", observation: "visible crease", reflection: "", next_step: "step" })).toThrow();
  const text = formatPalmReading({ photo_status: "clear", observation: "VISIBLE_FEATURE", reflection: "OPTIONAL_METAPHOR", next_step: "ACTION" });
  expect(text).toContain("VISIBLE_FEATURE");
  expect(text).toContain("OPTIONAL_METAPHOR");
});

test("incomplete Oracle results are rejected instead of saved as a complete reading", () => {
  expect(oracleResultSchema.safeParse({ main_message: "message" }).success).toBe(false);
  expect(oracleResultSchema.safeParse({ main_message: "message", reflection: "reflection", next_step: "action", affirmation: "affirmation", question: "question" }).success).toBe(true);
});