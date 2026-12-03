import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { pageMeta, parsePagination } from "@/lib/http/pagination";
import { apiError } from "@/lib/http/response";
export async function GET(request: Request) {
  const access = await requirePermission("profile:edit-own");
  if (!access.ok)
    return apiError(
      access.error,
      "Silakan masuk.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const user = access.user;
  const p = parsePagination(request.url);
  if (!p) return apiError("VALIDATION_ERROR", "Pagination tidak valid.", 400);
  const where = { userId: user.id };
  const [data, total, unread] = await prisma.$transaction([
    prisma.notification.findMany({
      where,
      skip: p.skip,
      take: p.limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { ...where, readAt: null } }),
  ]);
  return Response.json({
    data,
    meta: { ...pageMeta(p.page, p.limit, total), unread },
  });
}
export async function PATCH() {
  const access = await requirePermission("profile:edit-own");
  if (!access.ok)
    return apiError(
      access.error,
      "Silakan masuk.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const user = access.user;
  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  return Response.json({ data: { markedAllRead: true } });
}
