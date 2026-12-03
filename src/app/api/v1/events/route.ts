import { eventSchema } from "@/features/interactions/validation";
import type { Prisma } from "@/generated/prisma/client";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";
import { pageMeta, parsePagination } from "@/lib/http/pagination";
export async function GET(request: Request) {
  const p = parsePagination(request.url);
  if (!p) return apiError("VALIDATION_ERROR", "Pagination tidak valid.", 400);
  const where: Prisma.EventWhereInput = {
    status: { in: ["PUBLISHED", "FULL"] },
  };
  const [data, total] = await prisma.$transaction([
    prisma.event.findMany({
      where,
      skip: p.skip,
      take: p.limit,
      orderBy: { startsAt: "asc" },
      include: { _count: { select: { participants: true } } },
    }),
    prisma.event.count({ where }),
  ]);
  return Response.json({ data, meta: pageMeta(p.page, p.limit, total) });
}
export async function POST(request: Request) {
  const access = await requirePermission("event:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const parsed = eventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return validationError(parsed.error);
  if (parsed.data.communityId) {
    const membership = await prisma.communityMember.findFirst({
      where: {
        communityId: parsed.data.communityId,
        userId: access.user.id,
        status: "ACTIVE",
        role: { in: ["OWNER", "ADMIN"] },
      },
    });
    if (!membership)
      return apiError("FORBIDDEN", "Bukan pengurus komunitas.", 403);
  }
  const data = await prisma.event.create({
    data: { ...parsed.data, organizerId: access.user.id, status: "PUBLISHED" },
  });
  return Response.json({ data }, { status: 201 });
}
