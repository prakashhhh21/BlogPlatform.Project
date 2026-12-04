# Blockline — Blog Platform with Comments

A production-ready, full-stack blogging platform with authentication, a paginated and searchable
feed, a Markdown post editor, and a threaded-in-time comments system. Built as a portfolio-grade
demonstration of a complete client/server architecture with security enforced at the database
boundary.

## Tech Stack & Architecture

| Layer | Technology | Role |
| --- | --- | --- |
| Frontend | React 18 + TypeScript + Vite | SPA with typed views and routing |
| Styling | Tailwind CSS | Design system (colors, spacing, responsive layout) |
| Backend | Supabase (Postgres) | Data persistence, REST-style Data API |
| Auth | Supabase Auth (email/password) | JWT-issued sessions, bcrypt-hashed credentials |
| Authorization | Postgres Row Level Security | Author-only edit/delete enforced server-side |

### Why a Backend-as-a-Service data layer?

Instead of a hand-rolled Express server in front of a database, this project uses Supabase: the
Postgres database exposes a hardened REST endpoint, authentication issues real JWTs, and every
authorization rule (only an author can edit their own post, only a commenter can delete their own
comment) is enforced **in the database itself** via Row Level Security policies — not merely in
UI code. This is the same trust model as a traditional `routes → controllers → middleware →
models` stack, but with the middleware layer (authentication, ownership, validation constraints)
guaranteed by the engine that owns the data.

### Project structure

```
src/
├── main.tsx                     # App entry: router + auth provider
├── App.tsx                      # Route table and layout shell
├── index.css                    # Tailwind entry
├── context/
│   └── AuthContext.tsx          # Session state, sign-up/in/out, error mapping
├── lib/
│   ├── supabase.ts              # Singleton Supabase client (env-driven config)
│   ├── database.types.ts        # Generated-style database type definitions
│   ├── types.ts                 # Domain models (Post, Comment, Profile)
│   └── format.ts                # Date/reading-time/excerpt formatting helpers
├── services/                    # API client layer (the "API client" tier)
│   ├── posts.ts                 # CRUD, pagination, search, categories, tags
│   └── comments.ts              # List, create, delete comments per post
├── components/
│   ├── layout/Layout.tsx        # Navbar, footer, auth-aware navigation
│   ├── blog/
│   │   ├── PostCard.tsx         # Feed card with category/tags/meta
│   │   ├── CommentSection.tsx   # Chronological comments, add/delete
│   │   └── Markdown.tsx         # XSS-safe Markdown renderer (React nodes)
│   └── ui/                      # Design-system primitives
│       ├── Button.tsx, Field.tsx (Input/Textarea), Badge.tsx
│       ├── Spinner.tsx, EmptyState.tsx, ErrorBanner.tsx
└── pages/
    ├── AuthPage.tsx             # Login / Register (two modes)
    ├── BlogFeedPage.tsx         # Paginated + searchable feed
    ├── PostDetailPage.tsx       # Full post + comments
    └── PostEditorPage.tsx       # Create / edit post (Markdown editor)
```

## Getting Started

### 1. Prerequisites

- Node.js 18+
- A (free) Supabase project — the database schema lives in one migration file (below).

### 2. Environment variables

Copy the template and fill in your project values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | Your Supabase project URL (Settings → API) |
| `VITE_SUPABASE_ANON_KEY` | Yes | Public anon key; safe for the browser, gated by RLS |

Only these two browser-safe values are needed. No service keys ship to the client — secrets never
leave the server environment.

### 3. Database schema

The full schema is applied as a single idempotent migration (see the SQL in the repository history
or the `migrations` record in your Supabase dashboard). It creates:

- `profiles` — public author identity (display name, bio), auto-created for every new signup by a
  `SECURITY DEFINER` trigger on `auth.users`.
- `posts` — title, Markdown `content`, `category`, `tags text[]`, timestamps.
- `comments` — `post_id` + `author_id` foreign keys, `content`, `created_at`.
- Indexes for feed ordering, category/tag filtering, comment listing, and trigram title search.

### 4. Run locally

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build
npm run typecheck # TypeScript check
npm run lint      # ESLint
```

## Features

### Authentication & Authorization

- Email/password registration and login with real, server-issued JWT sessions.
- Passwords hashed with bcrypt inside Supabase Auth — never stored or handled in app code.
- Session persistence across reloads with automatic token refresh.
- **Ownership enforcement lives in the database:** RLS policies guarantee only the author can
  update/delete their own posts and comments, regardless of what the client sends.
- Display name captured at signup and written to a public profile row by a trigger.

### Blog Management (CRUD)

- Create and edit posts with title, Markdown content, category, and up to 8 comma-separated tags.
- Paginated feed (9 posts per page) with total counts and Next/Previous navigation.
- Case-insensitive title search with a 300 ms debounce.
- Post detail view with reading time, updated-at tracking, and safe Markdown rendering.

### Comments

- Chronological (oldest-first) comment threads per post.
- Signed-in users can add and delete their own comments; anyone can read.
- Character counter, optimistic list append, and per-comment delete confirmation.

### UI/UX

- Fully responsive from mobile to desktop (single-column → 2-col → 3-col grid).
- Loading spinners, empty states, form validation feedback, and dismissible error banners.
- Accessible markup: labels tied to inputs, `aria-invalid` on failing fields, `role="alert"`
  on errors, keyboard-focusable buttons and links with visible focus rings.

## API Endpoint Reference

The Supabase Data API exposes every table as a REST resource at
`{VITE_SUPABASE_URL}/rest/v1/...`. The client library wraps these; the table below documents the
underlying HTTP contract.

| Method | Endpoint | Auth required | Description | Success | Errors |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/auth/v1/signup` | — | Register a new user (email, password, display name) | `200` | `400`, `422`, `429` |
| `POST` | `/auth/v1/token?grant_type=password` | — | Log in, receive a JWT access + refresh token | `200` | `400`, `401` |
| `POST` | `/auth/v1/logout` | Bearer JWT | Invalidate the current session | `204` | `401` |
| `GET` | `/rest/v1/posts?select=*,author:profiles!posts_author_id_fkey(id,display_name),comments(count)&order=created_at.desc&limit=9&offset=0` | — | Paginated feed, 9 per page, with author join and comment counts; `Prefer: count=exact` returns `Content-Range` totals | `200` | `400`, `500` |
| `GET` | `/rest/v1/posts?title=ilike.*{query}*&order=created_at.desc` | — | Search the feed by title | `200` | `400` |
| `GET` | `/rest/v1/posts?id=eq.{id}` | — | Fetch one post with author data | `200` | `400` |
| `POST` | `/rest/v1/posts` | Bearer JWT | Create a post; RLS checks `auth.uid() = author_id` | `201` | `400`, `401`, `403` |
| `PATCH` | `/rest/v1/posts?id=eq.{id}` | Bearer JWT | Update own post; RLS blocks other authors | `200` | `400`, `401`, `403`, `404` |
| `DELETE` | `/rest/v1/posts?id=eq.{id}` | Bearer JWT | Delete own post (cascades to comments) | `204` | `401`, `403`, `404` |
| `GET` | `/rest/v1/comments?post_id=eq.{id}&order=created_at.asc` | — | Chronological comments for one post | `200` | `400` |
| `POST` | `/rest/v1/comments` | Bearer JWT | Add a comment; RLS checks `auth.uid() = author_id` | `201` | `400`, `401`, `403` |
| `DELETE` | `/rest/v1/comments?id=eq.{id}` | Bearer JWT | Delete own comment | `204` | `401`, `403`, `404` |
| `GET` | `/rest/v1/profiles?id=eq.{id}` | — | Public author profile | `200` | `400` |
| `PATCH` | `/rest/v1/profiles?id=eq.{id}` | Bearer JWT | Update own display name / bio only (column-level grant) | `200` | `400`, `401`, `403` |

Common error envelope: `{ "message": string, "code": string, "hint": string|null, "details": string|null }`.
HTTP status codes follow REST semantics: `400` bad input, `401` missing/invalid JWT, `403` RLS
ownership violation, `404` no matching row, `500` unexpected server failure.

## Security

- **XSS:** post content is rendered through a hand-written Markdown engine that emits React nodes
  only — `dangerouslySetInnerHTML` is never used, so another author's content cannot inject markup.
- **Injection:** all database access goes through parameterized query builders (`ilike`,
  `eq`, `contains` filters), never raw string-concatenated SQL.
- **Authorization:** enforced by Postgres RLS (not just UI checks); a forged client request still
  hits the ownership predicate.
- **Secrets isolation:** only the publishable anon key reaches the browser; service-role keys are
  server-side only and are not referenced anywhere in this repo.
- **Input constraints:** database-level `CHECK` constraints cap title (200), content (100 000),
  comment (5 000), category (60), tag count (8) and bio (500) lengths; the client mirrors them.
