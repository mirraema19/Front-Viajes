import { useCallback, useState } from 'react'

export interface PopoverPlacement {
  open: boolean
  /** Abrir hacia arriba (no hay espacio abajo) */
  up: boolean
  /** Alinear a la derecha del campo (no hay espacio a la derecha) */
  right: boolean
  /** En pantallas chicas se muestra como panel inferior (bottom sheet) */
  sheet: boolean
}

const CLOSED: PopoverPlacement = { open: false, up: false, right: false, sheet: false }

/**
 * Estado de un selector desplegable. `openFrom` mide el espacio disponible
 * alrededor del campo (en el clic, no en el render) y decide dónde abrir.
 */
export function usePickerPopover(size: { width: number; height: number; sheetOnMobile?: boolean }) {
  const [placement, setPlacement] = useState<PopoverPlacement>(CLOSED)

  const openFrom = (trigger: HTMLElement) => {
    const r = trigger.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    // En móvil se usa panel inferior, salvo selectores compactos (ej. el reloj)
    const sheet = (size.sheetOnMobile ?? true) && vw < 640
    const spaceBelow = vh - r.bottom
    const up = !sheet && spaceBelow < size.height + 16 && r.top > spaceBelow
    const right = !sheet && r.left + size.width > vw - 16 && r.right - size.width >= 8
    setPlacement({ open: true, up, right, sheet })
  }
  const close = useCallback(() => setPlacement((p) => ({ ...p, open: false })), [])
  const toggle = (trigger: HTMLElement) => (placement.open ? close() : openFrom(trigger))

  return { placement, openFrom, close, toggle }
}
