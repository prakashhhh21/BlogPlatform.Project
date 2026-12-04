import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PenSquare, Search, Sparkles } from 'lucide-react'
import type { Post } from '@/lib/types'
import { fetchPosts } from '@/services/posts'
import { seedAiStories } from '@/services/aiStories'
import { useAuth } from '@/context/auth-context'
import { PostCard } from '@/components/blog/PostCard'
import { FeaturedHero } from '@/components/blog/FeaturedHero'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { Button } from '@/components/ui/Button'

const PAGE_SIZE = 9

export function BlogFeedPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [posts, setPosts] = useState<Post[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [seeding, setSeeding] = useState(false)
  const [seedMessage, setSeedMessage] = useState<string | null>(null)
  const searchDebounce = useRef<ReturnType<typeof setTimeout>>()

  const load = useCallback(async (targetPage: number, searchTerm: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchPosts({ page: targetPage, pageSize: PAGE_SIZE, search: searchTerm })
      setPosts(result.posts)
      setTotal(result.total)
      setPage(result.page)
      setTotalPages(result.totalPages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load(1, search)
  }, [load, search])

  function handleSearchChange(value: string) {
    setSearchInput(value)
    clearTimeout(searchDebounce.current)
    searchDebounce.current = setTimeout(() => {
      setSearch(value)
      setPage(1)
    }, 300)
  }

  function goToPage(next: number) {
    load(next, search)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSeedAiStories() {
    if (!user || !window.confirm('Add 100 original AI stories to your journal?')) return
    setSeeding(true)
    setSeedMessage(null)
    setError(null)
    try {
      const added = await seedAiStories(user.id)
      setSeedMessage(added > 0 ? `${added} AI stories added to your journal.` : 'Your 100 AI stories are already in the journal.')
      await load(1, search)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add AI stories.')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div>
      <FeaturedHero postCount={total} />

      <div id="latest" className="mb-6 mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">Latest dispatches</p>
          <h2 className="text-3xl font-bold tracking-tight text-stone-900">The Feed</h2>
          <p className="mt-1 text-sm text-stone-500">
            {total} {total === 1 ? 'story' : 'stories'} from the community
          </p>
        </div>
        {user && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleSeedAiStories} loading={seeding}>
              <Sparkles className="h-4 w-4" aria-hidden />
              Add 100 AI stories
            </Button>
            <Button onClick={() => navigate('/editor')}>
              <PenSquare className="h-4 w-4" aria-hidden />
              Write a post
            </Button>
          </div>
        )}
      </div>

      <div className="relative mb-8 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search posts by title..."
          aria-label="Search posts by title"
          className="w-full rounded-full border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
      </div>

      {seedMessage && (
        <p role="status" className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {seedMessage}
        </p>
      )}

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {loading ? (
        <Spinner label="Loading posts" />
      ) : posts.length === 0 ? (
        <EmptyState
          title={search ? 'No posts match your search' : 'No posts yet'}
          description={
            search
              ? `Nothing found for "${search}". Try a different query.`
              : 'Be the first to share a story with the community.'
          }
          action={
            !search && user ? (
              <Link to="/editor">
                <Button>Write the first post</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                Previous
              </Button>
              <span className="px-3 text-sm text-stone-600">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
