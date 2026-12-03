import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError } from "@/lib/http/response";
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("profile:edit-own");
  if (!access.ok)
    return apiError(
      access.error,
      "Silakan masuk.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const user = access.user;
  const { id } = await params;
  const result = await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { readAt: new Date() },
  });
  if (!result.count)
    return apiError("NOT_FOUND", "Notifikasi tidak ditemukan.", 404);
  return Response.json({ data: { id, read: true } });
}
