import "server-only";

import { prisma } from "@/infrastructure/db/prisma";
import { calculateTrendingScore } from "@/features/threads/trending";

export type HomepageFeed = "for-you" | "trending" | "latest" | "following";

export function normalizeHomepageFeed(value: string | undefined): HomepageFeed {
  return value === "trending" || value === "latest" || value === "following"
    ? value
    : "for-you";
}

export async function getHomepageData(feed: HomepageFeed) {
  const threadInclude = {
    forum: {
      select: { name: true, slug: true, category: { select: { name: true } } },
    },
    author: {
      select: {
        name: true,
        profile: { select: { username: true, displayName: true } },
      },
    },
    _count: { select: { comments: true, reactions: true, bookmarks: true } },
  } as const;

  const publicThreadWhere = { status: "PUBLISHED" as const, deletedAt: null };

  try {
    const [
      categories,
      feedThreads,
      latest,
      unanswered,
      events,
      communities,
      contributors,
    ] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: {
          forums: {
            orderBy: { name: "asc" },
            include: { _count: { select: { threads: true } } },
          },
        },
      }),
      prisma.thread.findMany({
        take: feed === "latest" ? 8 : 50,
        where: publicThreadWhere,
        orderBy: { createdAt: "desc" },
        include: threadInclude,
      }),
      prisma.thread.findMany({
        take: 5,
        where: publicThreadWhere,
        orderBy: { createdAt: "desc" },
        include: threadInclude,
      }),
      prisma.thread.findMany({
        take: 5,
        where: { ...publicThreadWhere, comments: { none: {} } },
        orderBy: { createdAt: "desc" },
        include: threadInclude,
      }),
      prisma.event.findMany({
        take: 5,
        where: { status: "PUBLISHED", startsAt: { gte: new Date() } },
        orderBy: { startsAt: "asc" },
        include: { _count: { select: { participants: true } } },
      }),
      prisma.community.findMany({
        take: 5,
        orderBy: { members: { _count: "desc" } },
        include: { _count: { select: { members: true, events: true } } },
      }),
      prisma.user.findMany({
        take: 5,
        where: { status: "ACTIVE", deletedAt: null },
        orderBy: { threads: { _count: "desc" } },
        select: {
          id: true,
          name: true,
          profile: {
            select: { username: true, displayName: true, city: true },
          },
          _count: { select: { threads: true, comments: true } },
        },
      }),
    ]);

    const rankedThreads =
      feed === "latest"
        ? feedThreads
        : [...feedThreads]
            .sort(
              (a, b) =>
                calculateTrendingScore({
                  comments: b._count.comments,
                  reactions: b._count.reactions,
                  bookmarks: b._count.bookmarks,
                  views: b.viewCount,
                  featured: b.isFeatured,
                  createdAt: b.createdAt,
                }) -
                calculateTrendingScore({
                  comments: a._count.comments,
                  reactions: a._count.reactions,
                  bookmarks: a._count.bookmarks,
                  views: a.viewCount,
                  featured: a.isFeatured,
                  createdAt: a.createdAt,
                }),
            )
            .slice(0, 8);
    return {
      categories,
      feedThreads: rankedThreads,
      latest,
      unanswered,
      events,
      communities,
      contributors,
    };
  } catch {
    return {
      categories: [],
      feedThreads: [],
      latest: [],
      unanswered: [],
      events: [],
      communities: [],
      contributors: [],
    };
  }
}
