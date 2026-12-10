# KinoHub

A multilingual, licensed-content movie and series discovery + streaming platform.

## Product direction
- Hybrid experience: searchable movie/series catalog plus authorized online playback.
- Devices: responsive web first; Android, iOS and Smart TV clients later.
- Languages: Uzbek, Russian and English.
- Theme: adaptive dark/light.
- Content: only owned or properly licensed media.

## Monorepo
- `apps/web`: Next.js web application.
- `apps/api`: NestJS API (added in the backend bootstrap task).
- `apps/admin`: administration interface (planned).
- `packages/*`: shared types, database and configuration (planned).

## Initial development
Requirements: Node.js 20.19+ or 22.12+, npm 10+.

```bash
npm install
npm run dev:web
```

The initial web app uses local demo catalog data only. Do not add unlicensed full-length films or direct stream URLs.

## Engineering principles
- Keep playback authorization and subscription checks on the server.
- Store media metadata separately from licensed playback assets.
- Never commit secrets; use environment variables and `.env.example`.
- Document migrations and test critical authorization flows.
