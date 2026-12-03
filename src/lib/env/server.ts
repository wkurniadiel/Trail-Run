import "server-only";

import { z } from "zod";

const optionalUrl = z.string().url().or(z.literal(""));

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32),
  GOOGLE_CLIENT_ID: z.string().default(""),
  GOOGLE_CLIENT_SECRET: z.string().default(""),
  DEV_AUTO_VERIFY_EMAIL: z.stringbool().default(false),
  RESEND_API_KEY: z.string().default(""),
  EMAIL_FROM: z.string().min(3).default("JelajahBareng <noreply@example.com>"),
  S3_ENDPOINT: optionalUrl.default(""),
  S3_REGION: z.string().min(1).default("ap-southeast-1"),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().default(""),
  S3_SECRET_ACCESS_KEY: z.string().default(""),
});

const result = serverEnvSchema.safeParse(process.env);

if (!result.success) {
  const variables = result.error.issues
    .map((issue) => issue.path.join("."))
    .join(", ");
  throw new Error(`Konfigurasi environment server tidak valid: ${variables}`);
}

export const serverEnv = result.data;
