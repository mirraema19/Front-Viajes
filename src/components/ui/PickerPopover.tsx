import { AnimatePresence, motion } from 'motion/react'
import { useEffect, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/cn'
import { Modal } from './Modal'
import type { PopoverPlacement } from './use-picker-popover'

interface PickerPopoverProps {
  placement: PopoverPlacement
  onClose: () => void
  /** Contenedor del campo: un clic fuera de él cierra el panel */
  rootRef: RefObject<HTMLElement | null>
  /** Título del panel inferior en móvil */
  title: string
  className?: string
  children: ReactNode
}

/** Panel flotante para calendario / reloj: se coloca donde hay espacio; en móvil es un bottom sheet */
export function PickerPopover({ placement, onClose, rootRef, title, className, children }: PickerPopoverProps) {
  const floating = placement.open && !placement.sheet

  useEffect(() => {
    if (!floating) return
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [floating, onClose, rootRef])

  return (
    <>
      <AnimatePresence>
        {floating && (
          <motion.div
            role="dialog"
            aria-label={title}
            initial={{ opacity: 0, y: placement.up ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement.up ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={cn(
              'absolute z-40 rounded-2xl border border-line bg-field p-3 shadow-lift',
              placement.up ? 'bottom-full mb-2' : 'top-full mt-2',
              placement.right ? 'right-0' : 'left-0',
              placement.up ? (placement.right ? 'origin-bottom-right' : 'origin-bottom-left') : placement.right ? 'origin-top-right' : 'origin-top-left',
              className,
            )}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={placement.open && placement.sheet} onClose={onClose} title={title} variant="sheet">
        <div className="flex justify-center pb-2">{children}</div>
      </Modal>
    </>
  )
}
