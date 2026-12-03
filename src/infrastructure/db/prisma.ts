import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { serverEnv } from "@/lib/env/server";

const globalForPrisma = globalThis as unknown as {
  jelajahBarengPrisma?: PrismaClient;
};
const adapter = new PrismaPg({ connectionString: serverEnv.DATABASE_URL });

export const prisma =
  globalForPrisma.jelajahBarengPrisma ?? new PrismaClient({ adapter });

if (serverEnv.NODE_ENV !== "production")
  globalForPrisma.jelajahBarengPrisma = prisma;
