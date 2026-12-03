import "server-only";
import type { UserRole, Visibility } from "@/domain/auth/types";
import { db } from "@/infrastructure/db/pool";

export type AccountProfile = {
  email: string;
  name: string | null;
  role: UserRole;
  username: string | null;
  displayName: string | null;
  bio: string | null;
  city: string | null;
  region: string | null;
  countryCode: string | null;
  interests: string[];
  profileVisibility: Visibility;
  activityVisibility: Visibility;
  allowMentions: boolean;
  emailNotifications: boolean;
};

export async function getAccountProfile(
  userId: string,
): Promise<AccountProfile> {
  const result = await db.query<{
    email: string;
    name: string | null;
    role: UserRole;
    username: string | null;
    display_name: string | null;
    bio: string | null;
    city: string | null;
    region: string | null;
    country_code: string | null;
    interests: string[] | null;
    profile_visibility: Visibility | null;
    activity_visibility: Visibility | null;
    allow_mentions: boolean | null;
    email_notifications: boolean | null;
  }>(
    `SELECT u.email,u.name,u.role,p.username,p.display_name,p.bio,p.city,p.region,p.country_code,pr.interests,pr.profile_visibility,pr.activity_visibility,pr.allow_mentions,pr.email_notifications FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id LEFT JOIN user_preferences pr ON pr.user_id=u.id WHERE u.id=$1 AND u.deleted_at IS NULL`,
    [userId],
  );
  const row = result.rows[0];
  if (!row) throw new Error("User tidak ditemukan");
  return {
    email: row.email,
    name: row.name,
    role: row.role,
    username: row.username,
    displayName: row.display_name,
    bio: row.bio,
    city: row.city,
    region: row.region,
    countryCode: row.country_code,
    interests: row.interests ?? [],
    profileVisibility: row.profile_visibility ?? "PUBLIC",
    activityVisibility: row.activity_visibility ?? "PRIVATE",
    allowMentions: row.allow_mentions ?? true,
    emailNotifications: row.email_notifications ?? true,
  };
}

export async function getPublicProfile(username: string) {
  const result = await db.query<{
    username: string;
    display_name: string;
    bio: string | null;
    city: string | null;
    region: string | null;
    role: UserRole;
  }>(
    `SELECT p.username,p.display_name,p.bio,p.city,p.region,u.role FROM user_profiles p JOIN users u ON u.id=p.user_id JOIN user_preferences pr ON pr.user_id=u.id WHERE lower(p.username)=lower($1) AND p.deleted_at IS NULL AND u.deleted_at IS NULL AND u.status='ACTIVE' AND pr.profile_visibility='PUBLIC'`,
    [username],
  );
  return result.rows[0] ?? null;
}
