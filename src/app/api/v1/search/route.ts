import { z } from "zod";
import { prisma } from "@/infrastructure/db/prisma";
import { validationError } from "@/lib/http/response";

const schema = z.object({
  q: z.string().trim().min(2).max(100),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});
export async function GET(request: Request) {
  const parsed = schema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  if (!parsed.success) return validationError(parsed.error);
  const contains = parsed.data.q;
  const take = parsed.data.limit;
  const [threads, forums, users, communities, events, routes, tags] =
    await Promise.all([
      prisma.thread.findMany({
        where: {
          deletedAt: null,
          status: "PUBLISHED",
          OR: [
            { title: { contains, mode: "insensitive" } },
            { content: { contains, mode: "insensitive" } },
          ],
        },
        take,
        select: { id: true, title: true, slug: true },
      }),
      prisma.forum.findMany({
        where: {
          OR: [
            { name: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } },
          ],
        },
        take,
        select: { id: true, name: true, slug: true },
      }),
      prisma.userProfile.findMany({
        where: {
          deletedAt: null,
          OR: [
            { username: { contains, mode: "insensitive" } },
            { displayName: { contains, mode: "insensitive" } },
          ],
        },
        take,
        select: { username: true, displayName: true, city: true },
      }),
      prisma.community.findMany({
        where: {
          visibility: "PUBLIC",
          OR: [
            { name: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } },
          ],
        },
        take,
        select: { id: true, name: true, slug: true, city: true },
      }),
      prisma.event.findMany({
        where: {
          status: { in: ["PUBLISHED", "FULL"] },
          OR: [
            { title: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } },
          ],
        },
        take,
        select: { id: true, title: true, slug: true, city: true },
      }),
      prisma.route.findMany({
        where: {
          visibility: "PUBLIC",
          OR: [
            { name: { contains, mode: "insensitive" } },
            { description: { contains, mode: "insensitive" } },
          ],
        },
        take,
        select: { id: true, name: true, slug: true },
      }),
      prisma.tag.findMany({
        where: { name: { contains, mode: "insensitive" } },
        take,
      }),
    ]);
  return Response.json({
    data: { threads, forums, users, communities, events, routes, tags },
  });
}
