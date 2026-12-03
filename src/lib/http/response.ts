import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function apiError(
  code: string,
  message: string,
  status: number,
  fieldErrors?: Record<string, string[]>,
) {
  return NextResponse.json(
    { error: { code, message, fieldErrors } },
    { status },
  );
}

export function validationError(error: ZodError) {
  return apiError(
    "VALIDATION_ERROR",
    "Input tidak valid.",
    400,
    error.flatten().fieldErrors as Record<string, string[]>,
  );
}
