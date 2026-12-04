import { supabase } from '@/lib/supabase'
import type { PaginatedPosts, Post, PostInput } from '@/lib/types'

const POSTS_SELECT = 'id, author_id, title, content, category, tags, created_at, updated_at, comments(count)'
const AUTHOR_SELECT = 'author:profiles!posts_author_id_fkey(id, display_name)'

export interface FetchPostsOptions {
  page?: number
  pageSize?: number
  search?: string
  category?: string
  tag?: string
  authorId?: string
}

export async function fetchPosts({
  page = 1,
  pageSize = 9,
  search = '',
  category,
  tag,
  authorId,
}: FetchPostsOptions = {}): Promise<PaginatedPosts> {
  let query = supabase
    .from('posts')
    .select(`${POSTS_SELECT}, ${AUTHOR_SELECT}`, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (search.trim()) {
    // Supabase escapes user input before it reaches the query builder, so
    // this is parameterized safely — no string concatenation into SQL.
    query = query.ilike('title', `%${search.trim()}%`)
  }
  if (category) query = query.eq('category', category)
  if (tag) query = query.contains('tags', [tag])
  if (authorId) query = query.eq('author_id', authorId)

  const from = (page - 1) * pageSize
  const { data, error, count } = await query.range(from, from + pageSize - 1)

  if (error) throw new Error(error.message)

  const total = count ?? 0
  return {
    posts: (data ?? []) as Post[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  }
}

export async function fetchPostById(id: string): Promise<Post | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(`${POSTS_SELECT}, ${AUTHOR_SELECT}`)
    .eq('id', id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data as Post) ?? null
}

export async function createPost(input: PostInput): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      title: input.title.trim(),
      content: input.content,
      category: input.category.trim() || 'General',
      tags: input.tags,
    })
    .select(`${POSTS_SELECT}, ${AUTHOR_SELECT}`)
    .single()

  if (error) throw new Error(error.message)
  return data as Post
}

export async function updatePost(id: string, input: PostInput): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .update({
      title: input.title.trim(),
      content: input.content,
      category: input.category.trim() || 'General',
      tags: input.tags,
    })
    .eq('id', id)
    .select(`${POSTS_SELECT}, ${AUTHOR_SELECT}`)
    .single()

  if (error) throw new Error(error.message)
  return data as Post
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function fetchCategories(): Promise<string[]> {
  const { data, error } = await supabase.from('posts').select('category').order('category')
  if (error) throw new Error(error.message)
  return Array.from(new Set((data ?? []).map((row) => row.category)))
}

export async function fetchPopularTags(limit = 12): Promise<string[]> {
  const { data, error } = await supabase.from('posts').select('tags')
  if (error) throw new Error(error.message)
  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    for (const tag of row.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tag]) => tag)
}
