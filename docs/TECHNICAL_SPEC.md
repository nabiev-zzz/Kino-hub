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

## Admin catalog API (initial foundation)
All routes below require the `x-admin-key` header. Configure `ADMIN_API_KEY` only in the API hosting environment.
- `GET /api/v1/admin/movies` — list all content, including drafts; supports page, limit and status filters.
- `POST /api/v1/admin/movies` — create a movie or series in DRAFT status.
- `PATCH /api/v1/admin/movies/:id` — update metadata and genre links.
- `POST /api/v1/admin/movies/:id/publish` — publish content.
- `POST /api/v1/admin/movies/:id/archive` — archive content.
- The shared admin key is a temporary server-side protection mechanism, not the final staff identity system. Replace it with individual admin accounts, role-based access and MFA before public production use.
- A responsive Admin workspace is available at `/admin`, with a secure login, content list, search, status filters, create/edit, publish and archive actions.
- The browser never receives the API key from a server response. The key is held in an HttpOnly, SameSite=Strict session cookie and forwarded only by a Next.js server route.
- Configure `KINOHUB_API_URL` and the same `ADMIN_API_KEY` in the web host environment; configure `ADMIN_API_KEY` on the API host as well.

## First release scope
- Responsive discovery and catalog UI.
- Authentication foundation.
- Movie, series and genre metadata APIs.
- Search and detail pages.
- Responsive Admin CMS workspace and server-side API proxy.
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
- RLS is enabled on all nine application tables. Public SELECT is limited to published catalog metadata, published series episodes/seasons, and poster/backdrop/trailer assets. User, favorites and watch-progress tables have no direct client policies.
