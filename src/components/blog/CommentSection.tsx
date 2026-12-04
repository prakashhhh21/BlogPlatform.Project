import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, Trash2 } from 'lucide-react'
import type { Comment } from '@/lib/types'
import { createComment, deleteComment, fetchCommentsByPost } from '@/services/comments'
import { useAuth } from '@/context/auth-context'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { Button } from '@/components/ui/Button'
import { timeAgo } from '@/lib/format'

export function CommentSection({ postId }: { postId: string }) {
  const { user } = useAuth()

  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setComments(await fetchCommentsByPost(postId))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments.')
    } finally {
      setLoading(false)
    }
  }, [postId])

  useEffect(() => {
    load()
  }, [load])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const content = draft.trim()
    if (!content) return

    setSubmitting(true)
    try {
      const created = await createComment(postId, content)
      setComments((prev) => [...prev, created])
      setDraft('')
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post your comment.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this comment?')) return
    setDeletingId(id)
    try {
      await deleteComment(id)
      setComments((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete the comment.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section aria-label="Comments">
      <h2 className="flex items-center gap-2 text-xl font-bold text-stone-900">
        <MessageSquare className="h-5 w-5" aria-hidden />
        Comments ({comments.length})
      </h2>

      {error && (
        <div className="mt-4">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {user ? (
        <form onSubmit={handleSubmit} className="mt-5">
          <label htmlFor="new-comment" className="sr-only">
            Write a comment
          </label>
          <textarea
            id="new-comment"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            maxLength={5000}
            placeholder="Share your thoughts..."
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder-stone-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-stone-400">{draft.trim().length}/5000</span>
            <Button type="submit" size="sm" loading={submitting} disabled={draft.trim().length === 0}>
              Post comment
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-5 rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-600">
          <Link to="/login" className="font-medium text-emerald-700 hover:underline">
            Sign in
          </Link>{' '}
          to join the conversation.
        </p>
      )}

      {loading ? (
        <Spinner label="Loading comments" />
      ) : comments.length === 0 ? (
        <p className="mt-8 text-center text-sm text-stone-400">No comments yet. Be the first to reply.</p>
      ) : (
        <ul className="mt-8 space-y-5">
          {comments.map((comment) => (
            <li key={comment.id} className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 text-sm font-semibold text-stone-600">
                {(comment.author?.display_name ?? '?').charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-white px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate text-sm font-semibold text-stone-800">
                      {comment.author?.display_name ?? 'Unknown'}
                    </span>
                    <time dateTime={comment.created_at} className="shrink-0 text-xs text-stone-400">
                      {timeAgo(comment.created_at)}
                    </time>
                  </div>
                  {user?.id === comment.author_id && (
                    <button
                      type="button"
                      onClick={() => handleDelete(comment.id)}
                      disabled={deletingId === comment.id}
                      aria-label="Delete comment"
                      className="rounded p-1 text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-stone-700">{comment.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
