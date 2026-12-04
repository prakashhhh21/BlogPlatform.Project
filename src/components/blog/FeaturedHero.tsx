import { ArrowUpRight, BookOpen, PenLine, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/auth-context'
import { Button } from '@/components/ui/Button'

const FEATURED_IMAGE =
  'https://images.pexels.com/photos/6989493/pexels-photo-6989493.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'

export function FeaturedHero({ postCount }: { postCount: number }) {
  const { user } = useAuth()

  return (
    <section className="relative isolate overflow-hidden rounded-[30px] border border-stone-200 bg-[#eeece8] shadow-[0_30px_80px_-42px_rgba(28,25,23,.35)]">
      <div className="absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl" />
      <div className="absolute -bottom-24 right-10 -z-10 h-72 w-72 rounded-full bg-amber-100/70 blur-3xl" />

      <div className="flex items-center justify-between border-b border-stone-300/70 px-6 py-5 sm:px-10">
        <div className="flex items-center gap-2 text-sm font-semibold tracking-[-0.02em] text-stone-950">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-stone-950 text-[11px] text-white">B</span>
          Blockline Journal
        </div>
        <span className="hidden rounded-full border border-stone-300 bg-white/60 px-3 py-1 text-xs text-stone-500 sm:block">
          Issue 01 / 2026
        </span>
      </div>

      <div className="grid gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-10 lg:px-12 lg:py-16">
        <div className="max-w-xl">
          <p className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            <BookOpen className="h-4 w-4" aria-hidden />
            AI stories worth explaining
          </p>
          <h1 className="max-w-lg text-4xl font-semibold leading-[.98] tracking-[-0.065em] text-stone-950 sm:text-6xl">
            Ideas for a more human future.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-stone-600 sm:text-lg">
            An independent journal about artificial intelligence, thoughtful products, and the people building what comes next.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={user ? '/editor' : '/register'}>
              <Button className="rounded-full bg-stone-950 px-5 text-white hover:bg-emerald-700">
                <PenLine className="h-4 w-4" aria-hidden />
                {user ? 'Publish a story' : 'Join the journal'}
              </Button>
            </Link>
            <a href="#latest" className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white/50 px-5 py-2 text-sm font-medium text-stone-800 transition-colors hover:border-stone-950 hover:bg-white">
              See the stories <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>

        <div className="relative min-h-[300px] sm:min-h-[380px]">
          <div className="absolute inset-x-3 top-4 overflow-hidden rounded-[22px] border border-white/80 bg-white/70 p-2 shadow-[0_25px_60px_-28px_rgba(28,25,23,.5)] backdrop-blur sm:inset-x-6 sm:top-2">
            <img src={FEATURED_IMAGE} alt="Colorful frosted glass abstract texture" className="h-[250px] w-full rounded-[16px] object-cover sm:h-[330px]" />
          </div>
          <div className="absolute -bottom-1 left-0 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white/90 px-4 py-3 shadow-lg shadow-stone-400/20 backdrop-blur sm:left-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-xs font-semibold text-stone-900">The human layer</p>
              <p className="mt-0.5 text-[11px] text-stone-500">AI, with intention</p>
            </div>
          </div>
          <div className="absolute -right-1 bottom-8 hidden rounded-2xl border border-stone-200 bg-stone-950 px-4 py-3 text-white shadow-lg sm:block">
            <p className="text-xl font-semibold">{postCount >= 500 ? '500+' : postCount}</p>
            <p className="mt-0.5 text-[11px] text-stone-400">published stories</p>
          </div>
        </div>
      </div>
    </section>
  )
}
