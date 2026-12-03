import "server-only";

import { randomBytes } from "node:crypto";
import { argon2id, argon2Verify } from "hash-wasm";

const ARGON2_OPTIONS = {
  iterations: 2,
  memorySize: 19_456,
  parallelism: 1,
  hashLength: 32,
} as const;

export async function hashPassword(password: string): Promise<string> {
  return argon2id({
    ...ARGON2_OPTIONS,
    password,
    salt: randomBytes(16),
    outputType: "encoded",
  });
}

export function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  return argon2Verify({ password, hash: passwordHash });
}
