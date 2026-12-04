import { FlaskConical } from 'lucide-react'

export function EmptyState({
  title,
  description,
  icon: Icon = FlaskConical,
  action,
}: {
  title: string
  description?: string
  icon?: React.ComponentType<{ className?: string }>
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
      <Icon className="mb-3 h-10 w-10 text-stone-300" aria-hidden />
      <h3 className="text-base font-semibold text-stone-800">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-stone-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
