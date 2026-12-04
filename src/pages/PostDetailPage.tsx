import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, Pencil, Tag, Trash2 } from 'lucide-react'
import type { Post } from '@/lib/types'
import { deletePost, fetchPostById } from '@/services/posts'
import { CommentSection } from '@/components/blog/CommentSection'
import { Markdown } from '@/components/blog/Markdown'
import { Badge } from '@/components/ui/Badge'
import { Spinner } from '@/components/ui/Spinner'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { Button } from '@/components/ui/Button'
import { formatDate, readingTime } from '@/lib/format'
import { useAuth } from '@/context/auth-context'

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const result = await fetchPostById(id)
      if (!result) {
        setError('This post does not exist or was removed.')
      }
      setPost(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load the post.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function handleDelete() {
    if (!post || !window.confirm('Delete this post and all of its comments? This cannot be undone.')) return
    setDeleting(true)
    try {
      await deletePost(post.id)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete the post.')
      setDeleting(false)
    }
  }

  if (loading) return <Spinner label="Loading post" />

  if (error && !post) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <ErrorBanner message={error} />
        <Link to="/" className="mt-6 inline-block text-sm font-medium text-emerald-700 hover:underline">
          Back to the feed
        </Link>
      </div>
    )
  }

  if (!post) return null

  const isAuthor = user?.id === post.author_id

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to feed
      </Link>

      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <Badge variant="default">{post.category}</Badge>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" aria-hidden />
            <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {readingTime(post.content)}
          </span>
        </div>

        <h1 className="text-3xl font-bold leading-tight tracking-tight text-stone-900 sm:text-4xl">
          {post.title}
        </h1>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-800">
              {(post.author?.display_name ?? '?').charAt(0).toUpperCase()}
            </span>
            <div>
              <p className="text-sm font-semibold text-stone-800">{post.author?.display_name ?? 'Unknown author'}</p>
              {post.updated_at !== post.created_at && (
                <p className="text-xs text-stone-400">Updated {formatDate(post.updated_at)}</p>
              )}
            </div>
          </div>

          {isAuthor && (
            <div className="flex items-center gap-2">
              <Link to={`/editor?edit=${post.id}`}>
                <Button variant="secondary" size="sm">
                  <Pencil className="h-4 w-4" aria-hidden />
                  Edit
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleDelete} loading={deleting} className="text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" aria-hidden />
                Delete
              </Button>
            </div>
          )}
        </div>
      </header>

      {post.tags.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2 border-y border-stone-100 py-4">
          <Tag className="h-4 w-4 text-stone-400" aria-hidden />
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <Markdown content={post.content} />

      <section className="mt-12 border-t border-stone-200 pt-8">
        <CommentSection postId={post.id} />
      </section>
    </article>
  )
}
