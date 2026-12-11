import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface SectionCardProps {
  icon: LucideIcon
  number?: number
  title: string
  children: ReactNode
  className?: string
}

/** Tarjeta de sección del formulario: encabezado de color con ícono + "N. Título" */
export function SectionCard({ icon: Icon, number, title, children, className }: SectionCardProps) {
  return (
    <section className={cn('rounded-2xl border border-line/70 bg-surface shadow-soft', className)}>
      <header className="flex items-center gap-3 rounded-t-2xl bg-surface-head px-4 py-3 sm:px-5">
        <Icon className="shrink-0 text-icon" size={26} strokeWidth={1.8} aria-hidden />
        <h2 className="text-lg font-semibold sm:text-xl">
          {number !== undefined && <span>{number}. </span>}
          {title}
        </h2>
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  )
}
