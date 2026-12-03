import { z } from "zod";

export const categoryInputSchema = z.object({
  name: z.string().trim().min(3).max(80),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
    ),
  description: z.string().trim().max(300).optional(),
  type: z.enum(["PECINTA_ALAM", "RUNNING", "REGIONAL"]),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const forumInputSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().trim().min(3).max(100),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(500),
  segment: z.enum(["PECINTA_ALAM", "RUNNING"]),
});

export const categoryUpdateSchema = categoryInputSchema
  .omit({ sortOrder: true })
  .partial()
  .extend({
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
    isActive: z.boolean().optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Setidaknya satu field harus diubah.",
  );

export const forumUpdateSchema = forumInputSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Setidaknya satu field harus diubah.",
  );
