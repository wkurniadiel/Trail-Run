import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { privacySchema } from "@/features/auth/validation";
import { authOptions } from "@/infrastructure/auth/options";
import { db } from "@/infrastructure/db/pool";
import { hasTrustedOrigin } from "@/infrastructure/security/rate-limit";
import { apiError, validationError } from "@/lib/http/response";

export async function PATCH(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const session = await getServerSession(authOptions);
  if (!session?.user?.id)
    return apiError("UNAUTHENTICATED", "Silakan masuk.", 401);
  const parsed = privacySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ id: string }>(
      `INSERT INTO user_preferences (user_id,interests,profile_visibility,activity_visibility,allow_mentions,email_notifications) VALUES ($1,'{}',$2,$3,$4,$5) ON CONFLICT (user_id) DO UPDATE SET profile_visibility=excluded.profile_visibility,activity_visibility=excluded.activity_visibility,allow_mentions=excluded.allow_mentions,email_notifications=excluded.email_notifications,updated_at=now() RETURNING id`,
      [
        session.user.id,
        parsed.data.profileVisibility,
        parsed.data.activityVisibility,
        parsed.data.allowMentions,
        parsed.data.emailNotifications,
      ],
    );
    await client.query(
      `INSERT INTO audit_logs (actor_id,action,entity_type,entity_id,summary) VALUES ($1,'UPDATE','UserPreference',$2,'Pengaturan privasi diperbarui')`,
      [session.user.id, result.rows[0]!.id],
    );
    await client.query("COMMIT");
    return NextResponse.json({ data: parsed.data });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
