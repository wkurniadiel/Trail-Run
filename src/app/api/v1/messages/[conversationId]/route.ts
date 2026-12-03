import { z } from "zod";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import {
  hasTrustedOrigin,
  requestIdentity,
  takeRateLimit,
} from "@/infrastructure/security/rate-limit";
import { pageMeta, parsePagination } from "@/lib/http/pagination";
import { apiError, validationError } from "@/lib/http/response";

const messageSchema = z.object({ content: z.string().trim().min(1).max(4000) });
async function membership(conversationId: string, userId: string) {
  return prisma.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId } },
    select: { isBlocked: true },
  });
}
export async function GET(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  const access = await requirePermission("message:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { conversationId } = await params;
  if (!(await membership(conversationId, access.user.id)))
    return apiError("NOT_FOUND", "Percakapan tidak ditemukan.", 404);
  const p = parsePagination(request.url);
  if (!p) return apiError("VALIDATION_ERROR", "Pagination tidak valid.", 400);
  const where = { conversationId, deletedAt: null };
  const [data, total] = await prisma.$transaction([
    prisma.message.findMany({
      where,
      skip: p.skip,
      take: p.limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.message.count({ where }),
  ]);
  return Response.json({ data, meta: pageMeta(p.page, p.limit, total) });
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("message:create");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  if (
    !takeRateLimit(
      `message:${access.user.id}:${requestIdentity(request)}`,
      30,
      60_000,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Terlalu banyak pesan.", 429);
  const { conversationId } = await params;
  const member = await membership(conversationId, access.user.id);
  if (!member || member.isBlocked)
    return apiError("FORBIDDEN", "Percakapan tidak tersedia.", 403);
  const parsed = messageSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return validationError(parsed.error);
  const data = await prisma.$transaction(async (tx) => {
    const message = await tx.message.create({
      data: {
        conversationId,
        senderId: access.user.id,
        content: parsed.data.content,
      },
    });
    await tx.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });
    return message;
  });
  return Response.json({ data }, { status: 201 });
}
