import { supabase } from '@/lib/supabase'
import type { Comment } from '@/lib/types'

const COMMENTS_SELECT = 'id, post_id, author_id, content, created_at, author:profiles!comments_author_id_fkey(id, display_name)'

export async function fetchCommentsByPost(postId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select(COMMENTS_SELECT)
    .eq('post_id', postId)
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as Comment[]
}

export async function createComment(postId: string, content: string): Promise<Comment> {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, content: content.trim() })
    .select(COMMENTS_SELECT)
    .single()

  if (error) throw new Error(error.message)
  return data as Comment
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase.from('comments').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
