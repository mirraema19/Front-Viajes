import { Info } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'

interface TooltipProps {
  content: string
  label: string
}

/** Ícono (i) con tooltip: hover y foco en escritorio, toque en móvil */
export function InfoTooltip({ content, label }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="grid size-7 place-items-center rounded-full text-ink transition-colors hover:bg-surface-head"
      >
        <Info size={19} strokeWidth={1.8} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 bottom-full z-30 mb-2 w-64 rounded-xl bg-ink px-3.5 py-2.5 text-xs leading-relaxed text-bg shadow-lift sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
