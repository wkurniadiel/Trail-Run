import "server-only";

import { Pool } from "pg";
import { serverEnv } from "@/lib/env/server";

const globalForPg = globalThis as unknown as { jelajahBarengPool?: Pool };

export const db =
  globalForPg.jelajahBarengPool ??
  new Pool({
    connectionString: serverEnv.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

if (serverEnv.NODE_ENV !== "production") globalForPg.jelajahBarengPool = db;
