import { NextResponse } from "next/server";
import { resetPasswordSchema } from "@/features/auth/validation";
import { db } from "@/infrastructure/db/pool";
import { hashToken } from "@/infrastructure/security/tokens";
import { hashPassword } from "@/infrastructure/security/password";
import { apiError, validationError } from "@/lib/http/response";

export async function POST(request: Request) {
  const parsed = resetPasswordSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const passwordHash = await hashPassword(parsed.data.password);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query<{ id: string; user_id: string }>(
      `SELECT id,user_id FROM password_reset_tokens WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now() FOR UPDATE`,
      [hashToken(parsed.data.token)],
    );
    const record = result.rows[0];
    if (!record) {
      await client.query("ROLLBACK");
      return apiError(
        "INVALID_TOKEN",
        "Tautan tidak valid atau kedaluwarsa.",
        400,
      );
    }
    await client.query(
      `UPDATE users SET password_hash=$2,updated_at=now() WHERE id=$1`,
      [record.user_id, passwordHash],
    );
    await client.query(
      `UPDATE password_reset_tokens SET used_at=now() WHERE id=$1`,
      [record.id],
    );
    await client.query("COMMIT");
    return NextResponse.json({ data: { reset: true } });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
