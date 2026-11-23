import { test, expect } from "bun:test";
import { SPALL_READING_COST, spallPhotoSchema, spallWorkspaceSchema } from "../src/lib/spall.schemas";

test("concrete readings cost 1 coin", () => { expect(SPALL_READING_COST).toBe(1); });
test("concrete readings require a valid image and request identifier", () => {
  const valid = { id: "00000000-0000-4000-8000-000000000001", filename: "concrete.jpg", image: "aGVsbG8=", mediaType: "image/jpeg" };
  expect(spallPhotoSchema.safeParse(valid).success).toBe(true);
  expect(spallPhotoSchema.safeParse({ ...valid, id: "" }).success).toBe(false);
  expect(spallPhotoSchema.safeParse({ ...valid, image: "" }).success).toBe(false);
  expect(spallPhotoSchema.safeParse({ ...valid, mediaType: "image/gif" }).success).toBe(false);
});
test("real workspaces start empty and reject malformed project records", () => {
  expect(spallWorkspaceSchema.safeParse({ projects: [], inspections: [], defects: [] }).success).toBe(true);
  expect(spallWorkspaceSchema.safeParse({ projects: [{ name: "Incomplete" }], inspections: [], defects: [] }).success).toBe(false);
});