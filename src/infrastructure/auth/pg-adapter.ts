import type {
  Adapter,
  AdapterAccount,
  AdapterSession,
  AdapterUser,
  VerificationToken,
} from "next-auth/adapters";
import type { Pool } from "pg";

type UserRow = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  email_verified: Date | null;
};
const mapUser = (row: UserRow): AdapterUser => ({
  id: row.id,
  name: row.name,
  email: row.email,
  image: row.image,
  emailVerified: row.email_verified,
});

export function PgAuthAdapter(pool: Pool): Adapter {
  return {
    async createUser(user: Omit<AdapterUser, "id">) {
      const result = await pool.query<UserRow>(
        `INSERT INTO users (name,email,image,email_verified,status) VALUES ($1,$2,$3,$4,'ACTIVE') RETURNING id,name,email,image,email_verified`,
        [user.name, user.email, user.image, user.emailVerified],
      );
      return mapUser(result.rows[0]!);
    },
    async getUser(id) {
      const result = await pool.query<UserRow>(
        `SELECT id,name,email,image,email_verified FROM users WHERE id=$1 AND deleted_at IS NULL`,
        [id],
      );
      return result.rows[0] ? mapUser(result.rows[0]) : null;
    },
    async getUserByEmail(email) {
      const result = await pool.query<UserRow>(
        `SELECT id,name,email,image,email_verified FROM users WHERE lower(email)=lower($1) AND deleted_at IS NULL`,
        [email],
      );
      return result.rows[0] ? mapUser(result.rows[0]) : null;
    },
    async getUserByAccount({ provider, providerAccountId }) {
      const result = await pool.query<UserRow>(
        `SELECT u.id,u.name,u.email,u.image,u.email_verified FROM users u JOIN accounts a ON a.user_id=u.id WHERE a.provider=$1 AND a.provider_account_id=$2 AND u.deleted_at IS NULL`,
        [provider, providerAccountId],
      );
      return result.rows[0] ? mapUser(result.rows[0]) : null;
    },
    async updateUser(user) {
      const result = await pool.query<UserRow>(
        `UPDATE users SET name=COALESCE($2,name),email=COALESCE($3,email),image=COALESCE($4,image),email_verified=COALESCE($5,email_verified),updated_at=now() WHERE id=$1 RETURNING id,name,email,image,email_verified`,
        [user.id, user.name, user.email, user.image, user.emailVerified],
      );
      return mapUser(result.rows[0]!);
    },
    async deleteUser(id) {
      const result = await pool.query<UserRow>(
        `DELETE FROM users WHERE id=$1 RETURNING id,name,email,image,email_verified`,
        [id],
      );
      return result.rows[0] ? mapUser(result.rows[0]) : null;
    },
    async linkAccount(account: AdapterAccount) {
      await pool.query(
        `INSERT INTO accounts (user_id,type,provider,provider_account_id,refresh_token,access_token,expires_at,token_type,scope,id_token,session_state) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (provider,provider_account_id) DO UPDATE SET access_token=excluded.access_token,refresh_token=excluded.refresh_token,expires_at=excluded.expires_at`,
        [
          account.userId,
          account.type,
          account.provider,
          account.providerAccountId,
          account.refresh_token,
          account.access_token,
          account.expires_at,
          account.token_type,
          account.scope,
          account.id_token,
          account.session_state,
        ],
      );
      return account as AdapterAccount;
    },
    async unlinkAccount({
      provider,
      providerAccountId,
    }: Pick<AdapterAccount, "provider" | "providerAccountId">) {
      await pool.query(
        `DELETE FROM accounts WHERE provider=$1 AND provider_account_id=$2`,
        [provider, providerAccountId],
      );
    },
    async createSession(session) {
      const result = await pool.query<AdapterSession>(
        `INSERT INTO sessions (session_token,user_id,expires) VALUES ($1,$2,$3) RETURNING session_token AS "sessionToken",user_id AS "userId",expires`,
        [session.sessionToken, session.userId, session.expires],
      );
      return result.rows[0]!;
    },
    async getSessionAndUser(sessionToken) {
      const result = await pool.query<
        UserRow & { session_token: string; user_id: string; expires: Date }
      >(
        `SELECT u.id,u.name,u.email,u.image,u.email_verified,s.session_token,s.user_id,s.expires FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.session_token=$1`,
        [sessionToken],
      );
      const row = result.rows[0];
      return row
        ? {
            session: {
              sessionToken: row.session_token,
              userId: row.user_id,
              expires: row.expires,
            },
            user: mapUser(row),
          }
        : null;
    },
    async updateSession(session) {
      const result = await pool.query<AdapterSession>(
        `UPDATE sessions SET expires=COALESCE($2,expires),updated_at=now() WHERE session_token=$1 RETURNING session_token AS "sessionToken",user_id AS "userId",expires`,
        [session.sessionToken, session.expires],
      );
      return result.rows[0] ?? null;
    },
    async deleteSession(sessionToken) {
      await pool.query(`DELETE FROM sessions WHERE session_token=$1`, [
        sessionToken,
      ]);
    },
    async createVerificationToken(token) {
      const result = await pool.query<VerificationToken>(
        `INSERT INTO verification_tokens (identifier,token,expires) VALUES ($1,$2,$3) RETURNING identifier,token,expires`,
        [token.identifier, token.token, token.expires],
      );
      return result.rows[0]!;
    },
    async useVerificationToken({ identifier, token }) {
      const result = await pool.query<VerificationToken>(
        `DELETE FROM verification_tokens WHERE identifier=$1 AND token=$2 RETURNING identifier,token,expires`,
        [identifier, token],
      );
      return result.rows[0] ?? null;
    },
  };
}
