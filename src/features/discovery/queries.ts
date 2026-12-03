import "server-only";

import { prisma } from "@/infrastructure/db/prisma";

export async function getDiscoveryData() {
  try {
    const [forums, routes, communities, events, threads] = await Promise.all([
      prisma.forum.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { threads: true } } },
      }),
      prisma.route.findMany({
        take: 6,
        where: { visibility: "PUBLIC" },
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true } } },
      }),
      prisma.community.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { members: true, events: true } } },
      }),
      prisma.event.findMany({
        take: 6,
        where: { status: "PUBLISHED", startsAt: { gte: new Date() } },
        orderBy: { startsAt: "asc" },
        include: { _count: { select: { participants: true } } },
      }),
      prisma.thread.findMany({
        take: 8,
        where: { status: "PUBLISHED", deletedAt: null },
        orderBy: { createdAt: "desc" },
        include: {
          forum: { select: { name: true } },
          author: { select: { name: true } },
          _count: { select: { comments: true, reactions: true } },
        },
      }),
    ]);
    return {
      forums,
      routes,
      communities,
      events,
      threads,
      connected: true as const,
    };
  } catch {
    return {
      forums: [],
      routes: [],
      communities: [],
      events: [],
      threads: [],
      connected: false as const,
    };
  }
}
