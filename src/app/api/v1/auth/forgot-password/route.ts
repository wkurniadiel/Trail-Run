import { NextResponse } from "next/server";
import { emailSchema } from "@/features/auth/validation";
import { db } from "@/infrastructure/db/pool";
import { sendTransactionalEmail } from "@/infrastructure/email/resend";
import {
  requestIdentity,
  takeRateLimit,
} from "@/infrastructure/security/rate-limit";
import { createSecureToken } from "@/infrastructure/security/tokens";

export async function POST(request: Request) {
  const generic = NextResponse.json({ data: { accepted: true } });
  if (
    !takeRateLimit(`forgot:${requestIdentity(request)}`, 5, 15 * 60_000).allowed
  )
    return generic;
  const parsed = emailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return generic;
  const result = await db.query<{ id: string }>(
    `SELECT id FROM users WHERE lower(email)=lower($1) AND status='ACTIVE' AND deleted_at IS NULL`,
    [parsed.data.email],
  );
  const user = result.rows[0];
  if (!user) return generic;
  const token = createSecureToken();
  await db.query(
    `INSERT INTO password_reset_tokens (user_id,token_hash,expires_at) VALUES ($1,$2,now()+interval '1 hour')`,
    [user.id, token.hash],
  );
  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/id/reset-password?token=${encodeURIComponent(token.raw)}`;
  await sendTransactionalEmail({
    to: parsed.data.email,
    subject: "Reset password JelajahBareng",
    text: `Reset password Anda melalui tautan berikut (berlaku 1 jam): ${url}`,
  });
  return generic;
}
