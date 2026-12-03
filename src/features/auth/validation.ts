import { z } from "zod";

const password = z
  .string()
  .min(12)
  .max(128)
  .regex(/[a-z]/)
  .regex(/[A-Z]/)
  .regex(/[0-9]/);
const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(24)
  .regex(/^[a-z0-9_]+$/);

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username,
  email: z.string().trim().toLowerCase().email().max(254),
  password,
});
export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(128),
});
export const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});
export const tokenSchema = z.object({ token: z.string().min(32).max(256) });
export const resetPasswordSchema = tokenSchema.extend({ password });

export const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  username,
  bio: z.string().trim().max(500),
  city: z.string().trim().max(80),
  region: z.string().trim().max(80),
  countryCode: z.string().trim().toUpperCase().length(2),
  interests: z
    .array(
      z.enum([
        "HIKING",
        "CAMPING",
        "MOUNTAINEERING",
        "TRAIL_RUNNING",
        "ROAD_RUNNING",
        "JOGGING",
        "MARATHON",
        "ULTRAMARATHON",
        "RECOVERY",
        "NUTRITION",
      ]),
    )
    .max(10),
});

export const privacySchema = z.object({
  profileVisibility: z.enum(["PRIVATE", "FOLLOWERS", "PUBLIC"]),
  activityVisibility: z.enum(["PRIVATE", "FOLLOWERS", "PUBLIC"]),
  allowMentions: z.boolean(),
  emailNotifications: z.boolean(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PrivacyInput = z.infer<typeof privacySchema>;
