import { Link } from 'react-router-dom'
import { Clock, MessageCircle, Tag } from 'lucide-react'
import type { Post } from '@/lib/types'
import { excerpt, formatDate, readingTime } from '@/lib/format'
import { Badge } from '@/components/ui/Badge'

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group flex flex-col rounded-xl border border-stone-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-3 flex items-center gap-2 text-xs text-stone-500">
        <Badge variant="default">{post.category}</Badge>
        <span aria-hidden>&middot;</span>
        <time dateTime={post.created_at}>{formatDate(post.created_at)}</time>
      </div>

      <Link to={`/post/${post.id}`} className="focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg">
        <h2 className="text-lg font-bold leading-snug text-stone-900 transition-colors group-hover:text-emerald-700">
          {post.title}
        </h2>
      </Link>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{excerpt(post.content)}</p>

      {post.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <Tag className="h-3.5 w-3.5 text-stone-400" aria-hidden />
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      <footer className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 text-xs text-stone-500">
        <span className="font-medium text-stone-700">{post.author?.display_name ?? 'Unknown author'}</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {readingTime(post.content)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden />
            {post.comments?.[0]?.count ?? 0}
          </span>
        </div>
      </footer>
    </article>
  )
}
