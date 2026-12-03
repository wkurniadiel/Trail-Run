import { NextResponse } from "next/server";
import { registerSchema } from "@/features/auth/validation";
import { db } from "@/infrastructure/db/pool";
import { sendTransactionalEmail } from "@/infrastructure/email/resend";
import {
  hasTrustedOrigin,
  requestIdentity,
  takeRateLimit,
} from "@/infrastructure/security/rate-limit";
import { createSecureToken } from "@/infrastructure/security/tokens";
import { hashPassword } from "@/infrastructure/security/password";
import { serverEnv } from "@/lib/env/server";
import { apiError, validationError } from "@/lib/http/response";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  if (
    !takeRateLimit(`register:${requestIdentity(request)}`, 5, 15 * 60_000)
      .allowed
  )
    return apiError("RATE_LIMITED", "Terlalu banyak percobaan.", 429);
  const parsed = registerSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const exists = await db.query(
    `SELECT 1 FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id WHERE lower(u.email)=lower($1) OR lower(p.username)=lower($2) LIMIT 1`,
    [parsed.data.email, parsed.data.username],
  );
  if (exists.rowCount)
    return apiError("CONFLICT", "Email atau username sudah digunakan.", 409);

  const passwordHash = await hashPassword(parsed.data.password);
  const token = createSecureToken();
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const user = await client.query<{ id: string }>(
      `INSERT INTO users (name,email,password_hash,status,email_verified) VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [
        parsed.data.name,
        parsed.data.email,
        passwordHash,
        serverEnv.DEV_AUTO_VERIFY_EMAIL ? "ACTIVE" : "PENDING_VERIFICATION",
        serverEnv.DEV_AUTO_VERIFY_EMAIL ? new Date() : null,
      ],
    );
    const userId = user.rows[0]!.id;
    await client.query(
      `INSERT INTO user_profiles (user_id,username,display_name,country_code) VALUES ($1,$2,$3,'ID')`,
      [userId, parsed.data.username, parsed.data.name],
    );
    await client.query(
      `INSERT INTO user_preferences (user_id,interests,locale) VALUES ($1,'{}','id')`,
      [userId],
    );
    if (!serverEnv.DEV_AUTO_VERIFY_EMAIL)
      await client.query(
        `INSERT INTO email_verification_tokens (user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '24 hours')`,
        [userId, token.hash],
      );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  if (!serverEnv.DEV_AUTO_VERIFY_EMAIL) {
    const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/id/verify-email?token=${encodeURIComponent(token.raw)}`;
    await sendTransactionalEmail({
      to: parsed.data.email,
      subject: "Verifikasi akun JelajahBareng",
      text: `Verifikasi akun Anda melalui tautan berikut (berlaku 24 jam): ${url}`,
    });
  }
  return NextResponse.json(
    {
      data: {
        registered: true,
        requiresVerification: !serverEnv.DEV_AUTO_VERIFY_EMAIL,
      },
    },
    { status: 201 },
  );
}
