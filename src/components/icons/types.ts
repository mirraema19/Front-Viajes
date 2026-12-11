import type { ComponentType } from 'react'

/** Cualquier ícono compatible: lucide-react o los SVG propios de components/icons */
export type IconType = ComponentType<{
  size?: number
  strokeWidth?: number
  className?: string
  'aria-hidden'?: boolean
}>
