import { createThreadSchema, makeSlug } from "@/features/threads/validation";
import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import {
  requestIdentity,
  hasTrustedOrigin,
  takeRateLimit,
} from "@/infrastructure/security/rate-limit";
import { apiError, validationError } from "@/lib/http/response";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const take = Math.min(
    Math.max(Number(url.searchParams.get("limit")) || 20, 1),
    50,
  );
  const threads = await prisma.thread.findMany({
    take,
    where: { status: "PUBLISHED", deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: {
      forum: { select: { name: true, slug: true } },
      author: { select: { name: true, image: true } },
      _count: { select: { comments: true, reactions: true } },
    },
  });
  return Response.json({ data: threads });
}

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request))
    return apiError("FORBIDDEN", "Origin tidak diizinkan.", 403);
  const access = await requirePermission("thread:create");
  if (!access.ok)
    return apiError(
      access.error,
      access.error === "UNAUTHORIZED"
        ? "Silakan masuk untuk membuat thread."
        : "Anda tidak memiliki akses.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  if (
    !takeRateLimit(
      `thread:${access.user.id}:${requestIdentity(request)}`,
      10,
      60_000,
    ).allowed
  )
    return apiError("RATE_LIMITED", "Terlalu banyak thread dibuat.", 429);
  const body: unknown = await request.json().catch(() => null);
  const parsed = createThreadSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  const author = await prisma.user.findUnique({
    where: { id: access.user.id },
    select: { createdAt: true, _count: { select: { threads: true } } },
  });
  if (!author) return apiError("UNAUTHORIZED", "Akun tidak ditemukan.", 401);
  const accountAge = Date.now() - author.createdAt.getTime();
  if (accountAge < 24 * 60 * 60_000 && author._count.threads >= 2)
    return apiError(
      "NEW_ACCOUNT_LIMIT",
      "Akun baru dibatasi maksimal dua thread pada 24 jam pertama.",
      429,
    );
  const duplicate = await prisma.thread.findFirst({
    where: {
      authorId: access.user.id,
      title: { equals: parsed.data.title, mode: "insensitive" },
      createdAt: { gte: new Date(Date.now() - 10 * 60_000) },
    },
    select: { id: true },
  });
  if (duplicate)
    return apiError(
      "DUPLICATE_CONTENT",
      "Thread serupa baru saja dibuat.",
      409,
    );
  const forum = await prisma.forum.findUnique({
    where: { id: parsed.data.forumId },
    select: { id: true },
  });
  if (!forum) return apiError("FORUM_NOT_FOUND", "Forum tidak ditemukan.", 404);
  const thread = await prisma.$transaction(async (tx) => {
    const created = await tx.thread.create({
      data: {
        ...parsed.data,
        authorId: access.user.id,
        slug: makeSlug(parsed.data.title),
      },
    });
    await tx.reputationTransaction.create({
      data: {
        userId: access.user.id,
        points: 5,
        reason: "THREAD_CREATED",
        entityType: "THREAD",
        entityId: created.id,
      },
    });
    return created;
  });
  return Response.json({ data: thread }, { status: 201 });
}
