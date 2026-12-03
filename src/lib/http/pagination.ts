import { z } from "zod";

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export function parsePagination(url: string) {
  const query = Object.fromEntries(new URL(url).searchParams);
  const parsed = paginationSchema.safeParse(query);
  if (!parsed.success) return null;
  return { ...parsed.data, skip: (parsed.data.page - 1) * parsed.data.limit };
}

export function pageMeta(page: number, limit: number, total: number) {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}
