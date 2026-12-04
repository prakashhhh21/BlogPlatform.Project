/*
# Blog platform schema: profiles, posts, comments

1. New Tables
- `profiles` — public author information, one row per registered user.
  - `id` (uuid, primary key, matches auth.users id)
  - `display_name` (text, shown as the author name on posts and comments)
  - `bio` (text, optional author bio)
  - `created_at` (timestamp)
- `posts` — blog posts.
  - `id` (uuid, primary key)
  - `author_id` (uuid, defaults to the authenticated user, references profiles)
  - `title` (text, 1-200 characters)
  - `content` (text, markdown-formatted body, up to 100,000 characters)
  - `category` (text, defaults to 'General')
  - `tags` (text array, free-form tags)
  - `created_at`, `updated_at` (timestamps)
- `comments` — comments attached to posts.
  - `id` (uuid, primary key)
  - `post_id` (uuid, references posts, deleted with the post)
  - `author_id` (uuid, defaults to the authenticated user, references profiles)
  - `content` (text, 1-5000 characters)
  - `created_at` (timestamp)

2. New Functions & Triggers
- `handle_new_user()` — SECURITY DEFINER trigger function that creates a
  matching `profiles` row whenever a new user signs up, deriving the display
  name from signup metadata or the email local part.
- `touch_updated_at()` — keeps `posts.updated_at` current on every update.
- Trigger `on_auth_user_created` on auth.users, and `posts_touch_updated_at`
  on posts.

3. Security
- Row Level Security enabled on all three tables.
- Profiles: publicly readable (authors are public information); each user may
  update only their own display name and bio.
- Posts: publicly readable (it is a blog); only signed-in users may create
  posts, and only the author may update or delete their own posts.
- Comments: publicly readable; only signed-in users may comment, and only the
  comment author may delete their own comment.
- Grants: SELECT on all tables for anon + authenticated; INSERT/UPDATE/DELETE
  on posts and comments for authenticated only; profiles UPDATE restricted to
  the display_name and bio columns.

4. Notes
- `owner_id` style columns default to `auth.uid()` so inserts that omit the
  owner automatically satisfy the ownership check.
- Indexes added for feed ordering (created_at), author lookups, category and
  tag filtering, comment listing, and trigram-accelerated title search.
- The pg_trgm extension is enabled for fuzzy title search.
*/

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'New Author' CHECK (char_length(display_name) BETWEEN 1 AND 80),
  bio text CHECK (char_length(bio) <= 500),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 100000),
  category text NOT NULL DEFAULT 'General' CHECK (char_length(category) BETWEEN 1 AND 60),
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    new.id,
    COALESCE(
      NULLIF(new.raw_user_meta_data ->> 'display_name', ''),
      split_part(new.email, '@', 1)
    )
  );
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  new.updated_at = now();
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS posts_touch_updated_at ON public.posts;
CREATE TRIGGER posts_touch_updated_at
BEFORE UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_author ON public.posts (author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON public.posts (category);
CREATE INDEX IF NOT EXISTS idx_posts_tags ON public.posts USING gin (tags);
CREATE INDEX IF NOT EXISTS idx_posts_title_trgm ON public.posts USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_comments_post_created ON public.comments (post_id, created_at);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT UPDATE (display_name, bio) ON public.profiles TO authenticated;

GRANT SELECT ON public.posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.posts TO authenticated;

GRANT SELECT ON public.comments TO anon, authenticated;
GRANT INSERT, DELETE ON public.comments TO authenticated;

DROP POLICY IF EXISTS "Profiles are publicly readable" ON public.profiles;
CREATE POLICY "Profiles are publicly readable"
ON public.profiles FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Posts are publicly readable" ON public.posts;
CREATE POLICY "Posts are publicly readable"
ON public.posts FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated users can create posts" ON public.posts;
CREATE POLICY "Authenticated users can create posts"
ON public.posts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can update own posts" ON public.posts;
CREATE POLICY "Authors can update own posts"
ON public.posts FOR UPDATE
TO authenticated
USING (auth.uid() = author_id)
WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can delete own posts" ON public.posts;
CREATE POLICY "Authors can delete own posts"
ON public.posts FOR DELETE
TO authenticated
USING (auth.uid() = author_id);

DROP POLICY IF EXISTS "Comments are publicly readable" ON public.comments;
CREATE POLICY "Comments are publicly readable"
ON public.comments FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Authenticated users can comment" ON public.comments;
CREATE POLICY "Authenticated users can comment"
ON public.comments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can delete own comments" ON public.comments;
CREATE POLICY "Authors can delete own comments"
ON public.comments FOR DELETE
TO authenticated
USING (auth.uid() = author_id);
