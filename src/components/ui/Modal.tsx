import { X } from 'lucide-react'
import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

type ModalVariant = 'center' | 'sheet' | 'drawer' | 'drawer-left'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  variant?: ModalVariant
  children: ReactNode
  className?: string
}

const panelMotion: Record<ModalVariant, { initial: TargetAndTransition; animate: TargetAndTransition }> = {
  center: { initial: { opacity: 0, y: 24, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 } },
  sheet: { initial: { y: '100%' }, animate: { y: 0 } },
  drawer: { initial: { x: '100%' }, animate: { x: 0 } },
  'drawer-left': { initial: { x: '-100%' }, animate: { x: 0 } },
}

const panelClasses: Record<ModalVariant, string> = {
  center: 'relative m-auto w-full max-w-lg max-h-[calc(100dvh-2rem)] rounded-3xl',
  sheet: 'absolute inset-x-0 bottom-0 max-h-[88dvh] rounded-t-3xl pb-[env(safe-area-inset-bottom)]',
  drawer: 'absolute top-0 right-0 h-full w-[min(22rem,88vw)] rounded-l-3xl pt-[env(safe-area-inset-top)]',
  'drawer-left': 'absolute top-0 left-0 h-full w-[min(18rem,85vw)] rounded-r-3xl pt-[env(safe-area-inset-top)]',
}

/** Modal accesible: portal, Escape, clic fuera, bloqueo de scroll y foco inicial */
export function Modal({ open, onClose, title, description, variant = 'center', children, className }: ModalProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const raf = requestAnimationFrame(() => panelRef.current?.focus())
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = overflow
      document.removeEventListener('keydown', onKey)
      previous?.focus?.()
    }
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-[100] flex', variant === 'center' && 'p-4')}>
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-[#1c140e]/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={panelMotion[variant].initial}
            animate={panelMotion[variant].animate}
            exit={panelMotion[variant].initial}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className={cn(
              'flex flex-col overflow-hidden border border-line bg-bg text-ink shadow-lift outline-none',
              panelClasses[variant],
              className,
            )}
          >
            {variant === 'sheet' && <span aria-hidden className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-line" />}
            <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 sm:px-6">
              <div>
                <h2 id={titleId} className="text-xl font-bold sm:text-2xl">
                  {title}
                </h2>
                {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('common.close')}
                className="grid size-10 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-surface-head"
              >
                <X size={22} />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
