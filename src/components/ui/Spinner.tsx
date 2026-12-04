import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/format'

interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-2 py-8 text-stone-500">
      <Loader2 className={cn('h-5 w-5 animate-spin', className)} aria-hidden />
      <span className="text-sm">{label}...</span>
    </div>
  )
}
