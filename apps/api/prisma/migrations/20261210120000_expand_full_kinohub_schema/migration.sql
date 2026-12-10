DO $$ BEGIN CREATE TYPE "UserRole" AS ENUM ('USER','MODERATOR','ADMIN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "CommentStatus" AS ENUM ('PENDING','APPROVED','HIDDEN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "UploadStatus" AS ENUM ('INITIATED','UPLOADING','COMPLETED','FAILED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "VideoJobStatus" AS ENUM ('QUEUED','PROCESSING','COMPLETED','FAILED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "VideoResolution" AS ENUM ('P360','P480','P720','P1080'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "role" "UserRole" NOT NULL DEFAULT 'USER', ADD COLUMN IF NOT EXISTS "isBlocked" boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS "twoFactorEnabled" boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS "twoFactorSecret" text;
ALTER TABLE "MediaAsset" ADD COLUMN IF NOT EXISTS "objectKey" text, ADD COLUMN IF NOT EXISTS "mimeType" text, ADD COLUMN IF NOT EXISTS "sizeBytes" bigint;
ALTER TABLE "Favorite" ADD COLUMN IF NOT EXISTS "episodeId" text;
ALTER TABLE "WatchProgress" ADD COLUMN IF NOT EXISTS "episodeId" text;

CREATE TABLE IF NOT EXISTS "Actor" ("id" text PRIMARY KEY,"name" text NOT NULL,"photoUrl" text,"bioUz" text,"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" timestamp(3) NOT NULL);
CREATE TABLE IF NOT EXISTS "MovieActor" ("movieId" text NOT NULL,"actorId" text NOT NULL,"role" text,CONSTRAINT "MovieActor_pkey" PRIMARY KEY ("movieId","actorId"),CONSTRAINT "MovieActor_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "MovieActor_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "Actor"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE IF NOT EXISTS "Rating" ("id" text PRIMARY KEY,"userId" text NOT NULL,"movieId" text,"episodeId" text,"value" integer NOT NULL,"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" timestamp(3) NOT NULL,CONSTRAINT "Rating_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "Rating_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "Rating_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE,CHECK (("movieId" IS NOT NULL)::int + ("episodeId" IS NOT NULL)::int = 1),CHECK ("value" BETWEEN 1 AND 10));
CREATE TABLE IF NOT EXISTS "Comment" ("id" text PRIMARY KEY,"userId" text NOT NULL,"movieId" text,"episodeId" text,"body" varchar(3000) NOT NULL,"status" "CommentStatus" NOT NULL DEFAULT 'PENDING',"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" timestamp(3) NOT NULL,CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "Comment_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "Comment_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE,CHECK (("movieId" IS NOT NULL)::int + ("episodeId" IS NOT NULL)::int = 1));
CREATE TABLE IF NOT EXISTS "WatchEvent" ("id" text PRIMARY KEY,"userId" text,"movieId" text,"episodeId" text,"event" text NOT NULL,"watchedAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "WatchEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,CONSTRAINT "WatchEvent_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE SET NULL ON UPDATE CASCADE,CONSTRAINT "WatchEvent_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE SET NULL ON UPDATE CASCADE);
CREATE TABLE IF NOT EXISTS "UploadSession" ("id" text PRIMARY KEY,"userId" text,"movieId" text,"objectKey" text NOT NULL,"uploadId" text,"fileName" text NOT NULL,"mimeType" text NOT NULL,"totalBytes" bigint NOT NULL,"status" "UploadStatus" NOT NULL DEFAULT 'INITIATED',"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" timestamp(3) NOT NULL,CONSTRAINT "UploadSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,CONSTRAINT "UploadSession_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE SET NULL ON UPDATE CASCADE);
CREATE TABLE IF NOT EXISTS "VideoJob" ("id" text PRIMARY KEY,"uploadSessionId" text,"movieId" text,"episodeId" text,"status" "VideoJobStatus" NOT NULL DEFAULT 'QUEUED',"attempts" integer NOT NULL DEFAULT 0,"progress" integer NOT NULL DEFAULT 0,"errorMessage" text,"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" timestamp(3) NOT NULL,CONSTRAINT "VideoJob_uploadSessionId_fkey" FOREIGN KEY ("uploadSessionId") REFERENCES "UploadSession"("id") ON DELETE SET NULL ON UPDATE CASCADE,CONSTRAINT "VideoJob_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE,CONSTRAINT "VideoJob_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE IF NOT EXISTS "VideoVariant" ("id" text PRIMARY KEY,"mediaAssetId" text NOT NULL,"resolution" "VideoResolution" NOT NULL,"width" integer NOT NULL,"height" integer NOT NULL,"bitrate" integer NOT NULL,"playlistKey" text NOT NULL,"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "VideoVariant_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE IF NOT EXISTS "Subtitle" ("id" text PRIMARY KEY,"mediaAssetId" text NOT NULL,"language" text NOT NULL,"label" text NOT NULL,"objectKey" text NOT NULL,"format" text NOT NULL DEFAULT 'vtt',"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "Subtitle_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE TABLE IF NOT EXISTS "AuditLog" ("id" text PRIMARY KEY,"actorId" text,"action" text NOT NULL,"entityType" text NOT NULL,"entityId" text,"metadata" jsonb,"ipAddress" text,"createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE);

DO $$ BEGIN ALTER TABLE "Favorite" ADD CONSTRAINT "Favorite_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE "WatchProgress" ADD CONSTRAINT "WatchProgress_episodeId_fkey" FOREIGN KEY ("episodeId") REFERENCES "Episode"("id") ON DELETE CASCADE ON UPDATE CASCADE; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "Favorite_userId_episodeId_key" ON "Favorite"("userId","episodeId");
CREATE INDEX IF NOT EXISTS "Favorite_episodeId_idx" ON "Favorite"("episodeId");
CREATE UNIQUE INDEX IF NOT EXISTS "WatchProgress_userId_episodeId_key" ON "WatchProgress"("userId","episodeId");
CREATE INDEX IF NOT EXISTS "WatchProgress_userId_lastWatchedAt_idx" ON "WatchProgress"("userId","lastWatchedAt");
CREATE INDEX IF NOT EXISTS "Actor_name_idx" ON "Actor"("name");
CREATE INDEX IF NOT EXISTS "MovieActor_actorId_idx" ON "MovieActor"("actorId");
CREATE UNIQUE INDEX IF NOT EXISTS "Rating_userId_movieId_key" ON "Rating"("userId","movieId");
CREATE UNIQUE INDEX IF NOT EXISTS "Rating_userId_episodeId_key" ON "Rating"("userId","episodeId");
CREATE INDEX IF NOT EXISTS "Rating_movieId_value_idx" ON "Rating"("movieId","value");
CREATE INDEX IF NOT EXISTS "Comment_status_createdAt_idx" ON "Comment"("status","createdAt");
CREATE INDEX IF NOT EXISTS "Comment_movieId_status_idx" ON "Comment"("movieId","status");
CREATE INDEX IF NOT EXISTS "WatchEvent_watchedAt_idx" ON "WatchEvent"("watchedAt");
CREATE INDEX IF NOT EXISTS "WatchEvent_movieId_watchedAt_idx" ON "WatchEvent"("movieId","watchedAt");
CREATE INDEX IF NOT EXISTS "UploadSession_userId_status_idx" ON "UploadSession"("userId","status");
CREATE INDEX IF NOT EXISTS "VideoJob_status_createdAt_idx" ON "VideoJob"("status","createdAt");
CREATE UNIQUE INDEX IF NOT EXISTS "VideoVariant_mediaAssetId_resolution_key" ON "VideoVariant"("mediaAssetId","resolution");
CREATE INDEX IF NOT EXISTS "Subtitle_mediaAssetId_language_idx" ON "Subtitle"("mediaAssetId","language");
CREATE INDEX IF NOT EXISTS "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId","createdAt");
CREATE INDEX IF NOT EXISTS "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType","entityId");
CREATE INDEX IF NOT EXISTS "User_role_isBlocked_idx" ON "User"("role","isBlocked");

ALTER TABLE "Actor" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MovieActor" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Rating" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Comment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WatchEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UploadSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VideoJob" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VideoVariant" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subtitle" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
