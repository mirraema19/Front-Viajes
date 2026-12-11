import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Spinner({ className, size = 20 }: { className?: string; size?: number }) {
  return <LoaderCircle aria-hidden size={size} className={cn('animate-spin', className)} />
}

/** Bloque de carga a pantalla parcial */
export function PageLoader({ label }: { label: string }) {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center text-icon">
      <Spinner size={36} />
      <span className="sr-only">{label}</span>
    </div>
  )
}
