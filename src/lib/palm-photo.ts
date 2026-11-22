import { z } from "zod";

export const PALM_PHOTO_MAX_BYTES = 4_000_000;
export const palmPhotoSchema = z.object({
  image: z.string().min(1).max(Math.ceil(PALM_PHOTO_MAX_BYTES / 3) * 4).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  note: z.string().trim().max(400).optional(),
});
