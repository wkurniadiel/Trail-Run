import { requirePermission } from "@/infrastructure/auth/authorization";
import { prisma } from "@/infrastructure/db/prisma";
import { apiError } from "@/lib/http/response";
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("event:join");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  const event = await prisma.event.findFirst({
    where: { id, status: { in: ["PUBLISHED", "FULL"] } },
    include: {
      _count: { select: { participants: { where: { status: "GOING" } } } },
    },
  });
  if (!event) return apiError("NOT_FOUND", "Event tidak ditemukan.", 404);
  const status =
    event.capacity && event._count.participants >= event.capacity
      ? "WAITLIST"
      : "GOING";
  const data = await prisma.eventParticipant.upsert({
    where: { eventId_userId: { eventId: id, userId: access.user.id } },
    update: { status },
    create: { eventId: id, userId: access.user.id, status },
  });
  return Response.json({ data });
}
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const access = await requirePermission("event:join");
  if (!access.ok)
    return apiError(
      access.error,
      "Akses ditolak.",
      access.error === "UNAUTHORIZED" ? 401 : 403,
    );
  const { id } = await params;
  await prisma.eventParticipant.updateMany({
    where: { eventId: id, userId: access.user.id },
    data: { status: "CANCELLED" },
  });
  return new Response(null, { status: 204 });
}
