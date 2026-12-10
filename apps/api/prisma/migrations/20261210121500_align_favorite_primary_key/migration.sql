ALTER TABLE "Favorite" ADD COLUMN IF NOT EXISTS "id" text;
UPDATE "Favorite" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;
ALTER TABLE "Favorite" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "Favorite" DROP CONSTRAINT IF EXISTS "Favorite_pkey";
ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id");
CREATE UNIQUE INDEX IF NOT EXISTS "Favorite_userId_movieId_key" ON "Favorite"("userId","movieId");
