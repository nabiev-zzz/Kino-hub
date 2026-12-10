# KinoHub Technical Specification

## Product
KinoHub is a multilingual movie and series discovery platform with licensed online playback.

## Clients
- Phase 1: responsive Next.js App Router web app.
- Later: Android, iOS and Smart TV clients consuming the same versioned API.

## Stack
- Web: Next.js App Router, React, TypeScript.
- API: NestJS, TypeScript, REST under /api/v1.
- Database: PostgreSQL with Prisma ORM.
- Cache/jobs: Redis and BullMQ (planned).
- Media delivery: licensed provider or managed video pipeline using HLS/DASH and CDN.

## Implemented API foundation
- `GET /api/v1/health` — service health.
- `GET /api/v1/catalog/movies` — published movie/series list with pagination and optional search, genre and type filters.
- `GET /api/v1/catalog/genres` — genres that have published content.
- `GET /api/v1/catalog/movies/:slug` — published content details, media metadata, seasons and episodes.
- Prisma schema includes users, genres, movies, seasons, episodes, media assets, favorites and watch progress.
- Genre seed data is metadata only; no copyrighted films or video files are included.

## First release scope
- Responsive discovery and catalog UI.
- Authentication foundation.
- Movie, series and genre metadata APIs.
- Search and detail pages.
- Admin content-management foundation.
- Health endpoint and deployment configuration.

## Content and playback rules
- Any sample catalog records must be clearly marked as illustrative.
- Full-length video playback must use content owned by KinoHub or covered by a valid license.
- Check territory, availability window, subscription entitlement and device/session policy on the server before issuing playback access.
- Store media metadata separately from playback credentials.
- Use short-lived signed playback URLs and DRM where required by the rights holder.

## Quality attributes
- Accessibility and responsive layout.
- Strict TypeScript and request validation.
- Secrets only in environment variables.
- Automated tests for authentication, catalog visibility and playback authorization.
- Backups and restore drills before production launch.

## Database setup
1. Create a PostgreSQL database.
2. Copy `apps/api/.env.example` to `apps/api/.env` and set `DATABASE_URL`.
3. From the repository root, install dependencies with `npm install`.
4. Run `npm run prisma:generate --workspace @kinohub/api`.
5. Create the initial migration with `npm run prisma:migrate --workspace @kinohub/api -- --name init`.
6. Add the starter genre records with `npm run db:seed --workspace @kinohub/api`.

The migration and seed steps require a reachable PostgreSQL instance. Do not put real credentials in Git.


## Supabase database environment
- Project: `KinoHub`
- Project reference: `vyghyemahwzkhtqmjzfk`
- Region: `eu-central-1` (Central Europe)
- Project API URL: `https://vyghyemahwzkhtqmjzfk.supabase.co`
- Initial schema migration has been applied and verified.
- Eight starter genre rows have been inserted.
- The API server must connect using a private PostgreSQL connection string stored as a server environment variable. Never expose it in browser code or commit it to Git.
- Before enabling any Supabase Data API access, define and review Row Level Security policies. RLS is currently disabled on the nine application tables; see the security review before exposing the database directly to client applications.

- RLS is enabled on all nine application tables. Public SELECT is limited to published catalog metadata, published series episodes/seasons, and poster/backdrop/trailer assets. User, favorites and watch-progress tables have no direct client policies.
