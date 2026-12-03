-- Additive migration: legacy CONTRIBUTOR and ADMIN values remain valid.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'COMMUNITY_ADMIN';
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'SUPER_ADMIN';

CREATE TYPE "CategoryType" AS ENUM ('PECINTA_ALAM', 'RUNNING', 'REGIONAL');

CREATE TABLE "categories" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "type" "CategoryType" NOT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ NOT NULL,
  CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");
CREATE INDEX "categories_type_sort_order_idx" ON "categories"("type", "sort_order");

ALTER TABLE "forums" ADD COLUMN "category_id" UUID;
CREATE INDEX "forums_category_id_created_at_idx" ON "forums"("category_id", "created_at");
ALTER TABLE "forums" ADD CONSTRAINT "forums_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
