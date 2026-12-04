import { Link, NavLink, useNavigate } from 'react-router-dom'
import { LogOut, PenSquare } from 'lucide-react'
import { useAuth } from '@/context/auth-context'
import { Button } from '@/components/ui/Button'

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-emerald-700' : 'text-stone-600 hover:text-stone-900'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-[#fafaf9]">
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#fafaf9]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-950 text-sm font-bold text-white shadow-sm">
              B
            </span>
            <span className="text-lg font-bold tracking-[-0.03em] text-stone-950">Blockline</span>
          </Link>

          <nav className="flex items-center gap-5" aria-label="Main navigation">
            <NavLink to="/" className={navLinkClass} end>
              Feed
            </NavLink>
            {user ? (
              <>
                <NavLink to="/editor" className={navLinkClass}>
                  <span className="hidden sm:inline">New Post</span>
                  <PenSquare className="h-4 w-4 sm:hidden" aria-hidden />
                </NavLink>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" aria-hidden />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10">{children}</main>

      <footer className="border-t border-stone-200 bg-white py-6">
        <div className="mx-auto max-w-6xl px-4 text-center text-xs text-stone-400 sm:px-6">
          Blockline — a full-stack blog platform. Built with React, Supabase, and Tailwind CSS.
        </div>
      </footer>
    </div>
  )
}
