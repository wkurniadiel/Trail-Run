-- Replace legacy role names before narrowing the enum to the five account roles.
UPDATE "users" SET "role" = 'COMMUNITY_ADMIN' WHERE "role"::text = 'CONTRIBUTOR';
UPDATE "users" SET "role" = 'SUPER_ADMIN' WHERE "role"::text = 'ADMIN';

CREATE TYPE "UserRole_new" AS ENUM ('MEMBER', 'COMMUNITY_ADMIN', 'MODERATOR', 'SUPER_ADMIN');
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "UserRole_new" USING ("role"::text::"UserRole_new");
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'MEMBER';
DROP TYPE "UserRole";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
