import { z } from "zod";
import {
  countMentions,
  sanitizeRichTextSource,
} from "@/infrastructure/security/content";

export const createThreadSchema = z.object({
  forumId: z.string().uuid("Forum tidak valid."),
  title: z.string().trim().min(10, "Judul minimal 10 karakter.").max(180),
  content: z
    .string()
    .trim()
    .min(30, "Isi thread minimal 30 karakter.")
    .max(20_000)
    .transform(sanitizeRichTextSource)
    .refine((value) => countMentions(value) <= 5, "Maksimal 5 mention."),
  isTripReport: z.boolean().default(false),
  type: z
    .enum([
      "DISCUSSION",
      "QUESTION",
      "TRIP_REPORT",
      "GEAR_REVIEW",
      "EVENT_REVIEW",
      "FIND_PARTNER",
      "ANNOUNCEMENT",
      "POLL",
      "RUN_REPORT",
    ])
    .default("DISCUSSION"),
  mountainName: z.string().trim().max(120).optional(),
  trailName: z.string().trim().max(120).optional(),
  activityDate: z.coerce.date().max(new Date()).optional(),
  elevationM: z.coerce.number().int().min(0).max(9000).optional(),
  durationMinutes: z.coerce.number().int().positive().max(100_000).optional(),
  difficulty: z.enum(["EASY", "MODERATE", "HARD", "EXTREME"]).optional(),
  trailCondition: z.string().trim().max(2000).optional(),
  waterSources: z.string().trim().max(1000).optional(),
  communicationSignal: z.string().trim().max(1000).optional(),
  estimatedCost: z.coerce.number().nonnegative().max(1_000_000_000).optional(),
  equipmentUsed: z.string().trim().max(2000).optional(),
  permitNotes: z.string().trim().max(2000).optional(),
  safetyNotes: z.string().trim().max(2000).optional(),
  runType: z
    .enum([
      "ROAD",
      "TRAIL",
      "INTERVAL",
      "TEMPO",
      "LONG_RUN",
      "RECOVERY",
      "RACE",
      "OTHER",
    ])
    .optional(),
  distanceKm: z.coerce.number().positive().max(1000).optional(),
  averagePaceSeconds: z.coerce.number().int().positive().max(86_400).optional(),
  location: z.string().trim().max(200).optional(),
  shoesUsed: z.string().trim().max(120).optional(),
  relatedEventId: z.string().uuid().optional(),
  trainingNotes: z.string().trim().max(3000).optional(),
});

export function makeSlug(title: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
  return `${base || "thread"}-${crypto.randomUUID().slice(0, 8)}`;
}
