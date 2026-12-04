import { cn } from '@/lib/format'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'accent' | 'outline'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  const styles = {
    default: 'bg-emerald-100 text-emerald-800',
    accent: 'bg-amber-100 text-amber-800',
    outline: 'border border-stone-300 text-stone-600 hover:border-emerald-500 hover:text-emerald-700',
  }[variant]

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
        styles,
        className,
      )}
    >
      {children}
    </span>
  )
}
