# TubeRef — YouTube reference implementation

A reference implementation inspired by **YouTube**. Creator/viewer roles, channels with atomic
subscriber counts, simulated video uploads, watch pages with HTML5 playback, reactions, threaded
comments, playlists, watch history and a creator studio.

Built with Next.js 16.4.6 (App Router), React 19, Tailwind 4, TypeScript, MongoDB + Mongoose,
bcryptjs, `jose` JWT in an HTTP-only cookie, and zod.

## Features

- **Auth** — register, login, logout, `/api/auth/me`, guarded app route group.
- **Channels** — one per account, handle/name/description/avatar/banner, search, subscribe /
  unsubscribe with atomic counters and self-subscribe protection, per-channel video feeds.
- **Videos** — multipart simulated upload (25 MB limit, MIME allowlist), locally stored media with a
  range-capable media route, metadata, tags, and `public` / `unlisted` / `private` visibility.
  Owner-only patch/delete; private videos are hidden from everyone but the owner.
- **Discovery** — global feed, subscription feed, title/tag/description search, channel search,
  `new` / `popular` sorting, bounded offset pagination with empty states.
- **Engagement** — atomic view counts with per-user watch history, like/dislike toggle (one reaction
  per user, switch or undo), threaded comments with comment likes.
- **Playlists** — create, rename, delete, add/remove videos, reorder with ownership checks.
- **Creator studio** — views, subscribers, simulated revenue estimate, likes, comments and a
  per-video visibility editor.
- **UI** — dark YouTube-inspired design, responsive grid, focus states, accessible labels, and
  loading/empty/error states.

## Setup

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

Open <http://localhost:3000> in development. For the canonical local deployment port:

```bash
npm run build && npm start -- -p 3211
```

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/youtube_ref` | MongoDB connection; the seed wipes **only** this database |
| `JWT_SECRET` | dev placeholder | HS256 signing secret for the session cookie — set a long random value in production |

Uploaded files are written to `storage/` (git-ignored) and served via `/api/media/[id]`.

### Seed

```bash
npm run seed
```

Idempotent: creates indexes, drops and rebuilds only `youtube_ref`, and regenerates media files.
Every demo password is `password123`.

**Demo accounts:** `alex@example.com`, `priya@example.com`, `marcus@example.com`,
`sofia@example.com`, `viewer@example.com` — all `password123`.
`alex` owns a channel with four videos, including the unlisted and private examples; `viewer`
has subscriptions, history and playlists but no channel.

## API table

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | – | Create account, set session cookie |
| POST | `/api/auth/login` | – | Sign in |
| POST | `/api/auth/logout` | – | Clear session cookie |
| GET | `/api/auth/me` | yes | Current user + channel |
| GET | `/api/channels` | – | List/search channels (`q`, `sort`, `page`, `limit`) |
| POST | `/api/channels` | yes | Create channel (one per account) |
| GET | `/api/channels/[id]` | – | Channel detail + `subscribedByMe` |
| PATCH | `/api/channels/[id]` | owner | Update channel fields |
| POST | `/api/channels/[id]/subscribe` | yes | Toggle subscription atomically |
| GET | `/api/channels/[id]/videos` | – | Public videos for a channel |
| GET | `/api/videos` | – | Feed (`q`, `sort`, `page`, `limit`, `feed=subscriptions`) |
| POST | `/api/videos` | yes | Multipart upload (`title`, `description`, `tags`, `visibility`, `file`) |
| GET | `/api/videos/[id]` | visibility | Video detail |
| PATCH | `/api/videos/[id]` | owner | Update metadata/visibility |
| DELETE | `/api/videos/[id]` | owner | Delete video and dependent documents/file |
| GET | `/api/media/[id]` | visibility | Stream bytes with `Range` support |
| POST | `/api/videos/[id]/view` | – | Atomic view increment + history (when signed in) |
| POST | `/api/videos/[id]/reaction` | yes | Toggle/switch like or dislike |
| GET | `/api/videos/[id]/comments` | visibility | Threaded comments |
| POST | `/api/videos/[id]/comments` | yes | Comment or reply (`parentId`) |
| POST | `/api/comments/[id]/like` | yes | Toggle comment like |
| GET | `/api/playlists` | yes | My playlists |
| POST | `/api/playlists` | yes | Create playlist |
| GET/PATCH/DELETE | `/api/playlists/[id]` | owner | Detail / rename / delete |
| POST | `/api/playlists/[id]/videos` | owner | Add video (no duplicates) |
| DELETE | `/api/playlists/[id]/videos/[videoId]` | owner | Remove video |
| PATCH | `/api/playlists/[id]/reorder` | owner | Reorder by entry ids |
| GET/DELETE | `/api/history` | yes | My history / clear it |
| DELETE | `/api/history/[videoId]` | yes | Remove one history entry |
| GET | `/api/studio` | yes | Channel stats + all own videos |

## Pages

`/`, `/login`, `/register`, `/home`, `/subscriptions`, `/watch/[id]`, `/channel/[id]`,
`/channel/new`, `/search`, `/upload`, `/playlists`, `/playlists/[id]`, `/history`, `/studio`.
All pages under the `(app)` group redirect anonymous visitors to `/login`.

## Verification

```bash
npm run lint
npm run typecheck
npm run build
npm run seed
npm start -- -p 3211
```

The local matrix exercises auth codes, list pagination/empty/filter/sort, every mutation for
success/400/401/403/404, all visibility and upload edge cases, and page statuses (200/307/404).
All 172 assertions pass in a clean run with zero server-log errors.

## Known limitations

- Uploads are simulated: files are stored whole on local disk; there is no transcoding, encoding
  ladder, checksum dedupe or object storage. `storage/` is unsuitable for multi-instance hosting.
- Revenue is a deterministic estimate (`views × $0.0025`), not real monetization.
- Search uses escaped regexes over title/description/tags rather than a full text-ranked engine.
- Thumbnails are generated gradient placeholders; there is no thumbnail extraction from uploads.
- Automatic view counting is a client POST once per watch-page mount, not a watched-time algorithm;
  it can be replayed and has no bot filtering.
- Private videos are owner-only; unlisted videos are reachable by anyone with the direct link, like
  the real product, but there is no share-token revocation.
- Comments are capped at 500 per video and pagination is offset-based rather than cursor-based.

## Top 3 improvements

1. Add real object storage + transcoding with adaptive bitrate and generated thumbnails.
2. Server-side deduplicated view events with watch-time thresholds and abuse protection.
3. Replace regex search with MongoDB Atlas Search (or similar) including ranking and filters.
