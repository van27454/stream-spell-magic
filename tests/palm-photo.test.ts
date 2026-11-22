import { test, expect } from "bun:test";
import { palmPhotoSchema, PALM_PHOTO_MAX_BYTES } from "../src/lib/palm-photo";

test("palm photos accept JPEG, PNG and WebP", () => {
  for (const mediaType of ["image/jpeg", "image/png", "image/webp"]) {
    expect(palmPhotoSchema.safeParse({ image: "aGVsbG8=", mediaType }).success).toBe(true);
  }
});
test("empty photos and unsupported formats are rejected", () => {
  expect(palmPhotoSchema.safeParse({ image: "", mediaType: "image/jpeg" }).success).toBe(false);
  expect(palmPhotoSchema.safeParse({ image: "aGVsbG8=", mediaType: "image/gif" }).success).toBe(false);
});
test("palm photos are limited to 4 MB", () => {
  expect(PALM_PHOTO_MAX_BYTES).toBe(4_000_000);
  expect(palmPhotoSchema.safeParse({ image: "A".repeat(Math.ceil(4_000_000 / 3) * 4 + 1), mediaType: "image/jpeg" }).success).toBe(false);
});