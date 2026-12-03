import { z } from "zod";
import {
  countMentions,
  sanitizeRichTextSource,
} from "@/infrastructure/security/content";

const commentContent = z
  .string()
  .trim()
  .min(2)
  .max(10_000)
  .transform(sanitizeRichTextSource)
  .refine((value) => countMentions(value) <= 5, "Maksimal 5 mention.");

export const idSchema = z.string().uuid();
export const commentCreateSchema = z.object({
  threadId: idSchema,
  parentId: idSchema.optional(),
  content: commentContent,
});
export const commentUpdateSchema = z.object({
  content: commentContent,
});
export const reactionSchema = z
  .object({
    threadId: idSchema.optional(),
    commentId: idSchema.optional(),
    type: z.enum(["LIKE", "LOVE", "INSIGHTFUL", "SUPPORT"]),
  })
  .refine(
    (value) => Boolean(value.threadId) !== Boolean(value.commentId),
    "Pilih tepat satu target.",
  );
export const followSchema = z.object({
  targetType: z.enum(["FORUM", "THREAD", "COMMUNITY", "USER"]),
  targetId: idSchema,
});
export const communitySchema = z.object({
  name: z.string().trim().min(3).max(100),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(100),
  description: z.string().trim().min(20).max(5000),
  city: z.string().trim().max(100).optional(),
  segment: z.enum(["PECINTA_ALAM", "RUNNING"]),
  visibility: z.enum(["PUBLIC", "PRIVATE"]).default("PUBLIC"),
});
export const eventSchema = z
  .object({
    communityId: idSchema.optional(),
    title: z.string().trim().min(5).max(160),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().trim().min(20).max(10_000),
    location: z.string().trim().min(3).max(200),
    city: z.string().trim().max(100).optional(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date().optional(),
    capacity: z.coerce.number().int().positive().max(100_000).optional(),
  })
  .refine((value) => !value.endsAt || value.endsAt > value.startsAt, {
    message: "Waktu selesai harus setelah waktu mulai.",
    path: ["endsAt"],
  });
export const reportSchema = z.object({
  entityType: z.enum([
    "THREAD",
    "COMMENT",
    "PROFILE",
    "COMMUNITY",
    "EVENT",
    "MESSAGE",
  ]),
  entityId: idSchema,
  reason: z.enum([
    "SPAM",
    "FRAUD",
    "HARASSMENT",
    "DANGEROUS_INFORMATION",
    "SEXUAL_CONTENT",
    "HATE",
    "COPYRIGHT",
    "PERSONAL_INFORMATION",
    "OTHER",
  ]),
  details: z.string().trim().max(3000).optional(),
});
export const moderationSchema = z.object({
  type: z.enum([
    "HIDE",
    "DELETE",
    "RESTORE",
    "LOCK",
    "UNLOCK",
    "MOVE",
    "WARN",
    "SUSPEND",
    "BAN",
  ]),
  entityType: z.string().trim().min(2).max(40),
  entityId: idSchema,
  reason: z.string().trim().min(5).max(1000),
  notes: z.string().trim().max(3000).optional(),
  expiresAt: z.coerce.date().optional(),
});
