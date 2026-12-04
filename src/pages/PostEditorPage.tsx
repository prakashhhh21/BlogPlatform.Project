import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Save } from 'lucide-react'
import { createPost, fetchPostById, updatePost } from '@/services/posts'
import { useAuth } from '@/context/auth-context'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { Spinner } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'

interface FormState {
  title: string
  category: string
  tags: string
  content: string
}

const EMPTY_FORM: FormState = { title: '', category: '', tags: '', content: '' }

function parseTags(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ).slice(0, 8)
}

export function PostEditorPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('edit')

  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [loadingPost, setLoadingPost] = useState(Boolean(editId))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [loadedEditId, setLoadedEditId] = useState<string | null>(null)

  // Guard against a stale ?edit= id when navigating between editor modes.
  useEffect(() => {
    if (!editId && !loadingPost) {
      setForm(EMPTY_FORM)
      setLoadedEditId(null)
      setError(null)
    }
  }, [editId, loadingPost])

  useEffect(() => {
    if (!editId || !user) return
    let cancelled = false
    setLoadingPost(true)
    fetchPostById(editId)
      .then((post) => {
        if (cancelled) return
        if (!post) {
          setError('Post not found.')
        } else if (post.author_id !== user.id) {
          setError('You can only edit your own posts.')
        } else {
          setForm({
            title: post.title,
            category: post.category,
            tags: post.tags.join(', '),
            content: post.content,
          })
          setLoadedEditId(editId)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load the post.')
      })
      .finally(() => {
        if (!cancelled) setLoadingPost(false)
      })
    return () => {
      cancelled = true
    }
  }, [editId, user])

  const isEditing = Boolean(editId && loadedEditId === editId)
  const wordCount = useMemo(() => form.content.trim().split(/\s+/).filter(Boolean).length, [form.content])

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function validate(): boolean {
    const errors: Partial<Record<keyof FormState, string>> = {}
    if (form.title.trim().length < 3) errors.title = 'Title must be at least 3 characters.'
    if (form.title.trim().length > 200) errors.title = 'Title must be under 200 characters.'
    if (form.content.trim().length < 20) errors.content = 'Content must be at least 20 characters.'
    if (form.category.trim().length > 60) errors.category = 'Category must be under 60 characters.'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const input = {
        title: form.title.trim(),
        content: form.content,
        category: form.category.trim() || 'General',
        tags: parseTags(form.tags),
      }
      const saved = isEditing && editId ? await updatePost(editId, input) : await createPost(input)
      navigate(`/post/${saved.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save the post.')
      setSubmitting(false)
    }
  }

  if (authLoading || loadingPost) return <Spinner label="Preparing editor" />

  if (!user) {
    return (
      <EmptyState
        title="Sign in to write"
        description="You need an account to publish posts on Blockline."
        action={<Button onClick={() => navigate('/login')}>Sign in</Button>}
      />
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-stone-900">
        {isEditing ? 'Edit post' : 'New post'}
      </h1>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8" noValidate>
        <Input
          label="Title"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          placeholder="What did you learn today?"
          maxLength={200}
          error={fieldErrors.title}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Category"
            value={form.category}
            onChange={(e) => update('category', e.target.value)}
            placeholder="General"
            maxLength={60}
            error={fieldErrors.category}
          />
          <Input
            label="Tags (comma separated)"
            value={form.tags}
            onChange={(e) => update('tags', e.target.value)}
            placeholder="react, typescript, career"
            error={fieldErrors.tags}
          />
        </div>

        <div>
          <Textarea
            label="Content (Markdown supported)"
            value={form.content}
            onChange={(e) => update('content', e.target.value)}
            rows={16}
            placeholder={'## Heading\n\nWrite **bold**, *italic*, `code`, lists and quotes in Markdown.'}
            error={fieldErrors.content}
          />
          <p className="mt-1.5 text-xs text-stone-400">{wordCount} words</p>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-5">
          <Button variant="secondary" onClick={() => navigate(-1)} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            <Save className="h-4 w-4" aria-hidden />
            {isEditing ? 'Save changes' : 'Publish post'}
          </Button>
        </div>
      </form>
    </div>
  )
}
