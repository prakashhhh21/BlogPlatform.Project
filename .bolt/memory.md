# Project memory

## Product intent & audience

- Blogging/content platform ("Bolt" project) built with Vite + React, pivoting toward an AI-themed editorial journal.
- Latest direction: showcase ~100 original AI "stories"/field notes as seeded demo content, published under the signed-in author.
- Core features: authentication, post CRUD with ownership protection, comments, search, pagination, Markdown rendering, Supabase persistence, responsive layouts.

## Brand personality & voice

- Premium, editorial, "studio-style" — distinctive, not template-y.
- Content voice for seeded posts: original "AI field notes" — reflective, journal-like writing about AI.

## Visual design & UX direction

- Homepage redesigned from the earlier dark hero to a **lighter, premium editorial/studio layout** (current aesthetic supersedes the dark-hero direction): abstract AI visual, rounded studio-style composition, refined typography, strong publishing CTA.
- Content-driven stats and real data preferred over placeholder numbers.
- Safer navigation for create-post flow (routed path).
- Attention to accessibility and mobile behavior.

## Decisions, constraints & rationale

- Stack constraints from `.bolt/prompt` apply (JSX, Tailwind, lucide-react, `@/` alias; avoid extra UI/icon packages).
- 100 AI stories implemented as an **idempotent bulk seed action** ("Add 100 AI stories") run by the signed-in user, not blind inserts — avoids duplicate posts and preserves per-post ownership/security.
- Database had zero profiles at seed time, so posts were not inserted; seeding requires a signed-up account first. This is the known pending step.
- Supabase requires complete `Database` types (incomplete typings make tables read-only).
- Target is ES2020: avoid ES2021+ helpers (e.g. `replaceAll`).
- Status: typecheck, lint, and production build all pass as of last turn.

## Open questions & assumptions

- Actual story upload awaits first account creation; assume user will sign up and click the seed action once.
- Assumed future polish may include profile pages, more sections, deployment.
- New light studio aesthetic should carry to future screens for consistency.