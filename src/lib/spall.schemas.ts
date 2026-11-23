import { z } from "zod";

export const SPALL_READING_COST = 1;
export const SPALL_PHOTO_MAX_BYTES = 4_000_000;
const text = z.string().max(20_000);
const level = z.enum(["Low", "Medium", "High"]);
export const spallPhotoSchema = z.object({
  id: z.string().uuid(),
  filename: z.string().min(1).max(200),
  image: z.string().min(1).max(Math.ceil(SPALL_PHOTO_MAX_BYTES / 3) * 4).regex(/^[A-Za-z0-9+/]+={0,2}$/),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  note: z.string().trim().max(2000).default(""),
  defectId: z.string().max(100).default(""),
});
const projectSchema = z.object({
  id: text, name: text, client: text, address: text, structureType: text,
  constructionYear: z.number(), inspectionDate: text, inspector: text,
  status: z.enum(["Active", "On hold", "Completed"]), notes: text,
});
const inspectionSchema = z.object({ id: text, projectId: text, date: text, inspector: text, structure: text, status: z.enum(["Draft", "In progress", "Completed"]) });
const defectSchema = z.object({
  id: text, projectId: text, inspectionId: text, structure: text, element: text,
  location: text, level: text, grid: text, type: text,
  length: z.number().nonnegative(), width: z.number().nonnegative(), depth: z.number().nonnegative(),
  orientation: text, areas: z.number().nonnegative(), observed: text,
  severity: z.enum(["Low", "Moderate", "High", "Critical"]), extent: text,
  rebarExposed: z.boolean(), rebarCorrosion: z.boolean(), looseConcrete: z.boolean(), waterIngress: z.boolean(),
  riskPeople: level, riskStructure: level, causes: z.array(text), confidence: level,
  causeNotes: text, actions: z.array(text), priority: level, timeframe: text, notes: text,
  status: z.enum(["Open", "Monitoring", "Repair scheduled", "Repaired", "Closed"]),
  history: z.array(z.object({ date: text, by: text, text })).max(2000),
});
export const spallWorkspaceSchema = z.object({ projects: z.array(projectSchema).max(2000), inspections: z.array(inspectionSchema).max(10_000), defects: z.array(defectSchema).max(10_000) });