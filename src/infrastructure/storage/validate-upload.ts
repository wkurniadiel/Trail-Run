import { z } from "zod";
import { allowedMediaTypes } from "@/infrastructure/storage/types";

export const uploadRequestSchema = z.object({
  fileName: z.string().min(1).max(180),
  contentType: z.enum(allowedMediaTypes),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(25 * 1024 * 1024),
});
