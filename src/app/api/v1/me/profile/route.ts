import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { profileSchema } from "@/features/auth/validation";
import { authOptions } from "@/infrastructure/auth/options";
import { db } from "@/infrastructure/db/pool";
import { hasTrustedOrigin } from "@/infrastructure/security/rate-limit";
import { apiError, validationError } from "@/lib/http/response";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return apiError("UNAUTHENTICATED", "Silakan masuk.", 401);
  const result = await db.query(
    `SELECT u.email,u.name,u.role,p.*,pr.interests,pr.profile_visibility,pr.activity_visibility,pr.allow_mentions,pr.email_notifications FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id LEFT JOIN user_preferences pr ON pr.user_id=u.id WHERE u.id=$1`,
    [session.user.id],
  );
  return NextResponse.json({ data: result.rows[0] ?? null });
}

export async function PATCH(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return apiError("UNAUTHENTICATED", "Silakan masuk.", 401);
  const userId = session.user.id;
  const parsed = profileSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const conflict = await db.query(
    `SELECT 1 FROM user_profiles WHERE lower(username)=lower($1) AND user_id<>$2`,
    [parsed.data.username, userId],
  );
  if (conflict.rowCount)
    return apiError("CONFLICT", "Username sudah digunakan.", 409);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE users SET name=$2,updated_at=now() WHERE id=$1`,
      [userId, parsed.data.displayName],
    );
    const profile = await client.query(
      `INSERT INTO user_profiles (user_id,username,display_name,bio,city,region,country_code) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (user_id) DO UPDATE SET username=excluded.username,display_name=excluded.display_name,bio=excluded.bio,city=excluded.city,region=excluded.region,country_code=excluded.country_code,updated_at=now() RETURNING *`,
      [
        userId,
        parsed.data.username,
        parsed.data.displayName,
        parsed.data.bio,
        parsed.data.city,
        parsed.data.region,
        parsed.data.countryCode,
      ],
    );
    await client.query(
      `INSERT INTO user_preferences (user_id,interests) VALUES ($1,$2) ON CONFLICT (user_id) DO UPDATE SET interests=excluded.interests,updated_at=now()`,
      [userId, parsed.data.interests],
    );
    await client.query("COMMIT");
    return NextResponse.json({ data: profile.rows[0] });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
