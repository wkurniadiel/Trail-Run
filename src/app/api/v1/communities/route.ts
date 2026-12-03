import { communitySchema } from "@/features/interactions/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError, validationError } from "@/lib/http/response";
import { pageMeta, parsePagination } from "@/lib/http/pagination";
export async function GET(request: Request) {
  const p = parsePagination(request.url);
  if (!p) return apiError("VALIDATION_ERROR", "Pagination tidak valid.", 400);
  const where = { visibility: "PUBLIC" as const };
  const [data, total] = await prisma.$transaction([
    prisma.community.findMany({
      where,
      skip: p.skip,
      take: p.limit,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { members: true, events: true } } },
    }),
    prisma.community.count({ where }),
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
  const parsed = communitySchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const data = await prisma.$transaction(async (tx) => {
    const community = await tx.community.create({
      data: { ...parsed.data, ownerId: access.user.id },
    });
    await tx.communityMember.create({
      data: {
        communityId: community.id,
        userId: access.user.id,
        role: "OWNER",
        status: "ACTIVE",
      },
    });
    return community;
  });
  return Response.json({ data }, { status: 201 });
}
