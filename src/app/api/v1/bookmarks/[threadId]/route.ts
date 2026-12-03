import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError } from "@/lib/http/response";
export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ threadId: string }> },
) {
  const access = await requirePermission("bookmark:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { threadId } = await params;
  const thread = await prisma.thread.findUnique({
    where: { id: threadId },
    select: { id: true },
  });
  if (!thread) return apiError("NOT_FOUND", "Thread tidak ditemukan.", 404);
  const data = await prisma.bookmark.upsert({
    where: { userId_threadId: { userId: access.user.id, threadId } },
    update: {},
    create: { userId: access.user.id, threadId },
  });
  return Response.json({ data });
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ threadId: string }> },
) {
  const access = await requirePermission("bookmark:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { threadId } = await params;
  await prisma.bookmark.deleteMany({
    where: { userId: access.user.id, threadId },
  });
  return new Response(null, { status: 204 });
}
