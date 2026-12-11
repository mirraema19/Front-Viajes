import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Muestra/oculta contenido animando altura + opacidad.
 * Al terminar de abrir, el overflow vuelve a "visible" para no recortar
 * popovers (ej. el calendario) que sobresalen de la sección.
 */
export function Collapse({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
          animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }}
          exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
