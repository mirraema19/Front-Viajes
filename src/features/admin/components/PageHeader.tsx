import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface PageHeaderProps {
  title: string
  subtitle?: ReactNode
  actions?: ReactNode
  back?: { to: string; label: string }
}

export function PageHeader({ title, subtitle, actions, back }: PageHeaderProps) {
  return (
    <div className="space-y-3">
      {back && (
        <Link
          to={back.to}
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-brand"
        >
          <ArrowLeft size={18} />
          {back.label}
        </Link>
      )}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-1 text-ink-soft">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </header>
    </div>
  )
}

/** Tarjeta de sección de formulario del panel */
export function FormSection({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line/70 bg-surface shadow-soft">
      <header className="flex items-center justify-between gap-3 rounded-t-2xl bg-surface-head px-5 py-3">
        <h2 className="font-semibold">{title}</h2>
        {aside}
      </header>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  )
}
