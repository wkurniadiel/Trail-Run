import { reportSchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import {
  hasTrustedOrigin,
  requestIdentity,
  takeRateLimit,
} from "@/infrastructure/security/rate-limit";
import { apiError, validationError } from "@/lib/http/response";
export async function POST(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("report:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  if (
    !takeRateLimit(
      `report:${access.user.id}:${requestIdentity(request)}`,
      5,
      60_000,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Terlalu banyak laporan.", 429);
  const parsed = reportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  const data = await prisma.report.create({
    data: { reporterId: access.user.id, ...parsed.data },
  });
  return Response.json({ data }, { status: 201 });
}
