import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { scrollToId } from '@/lib/scroll'

/**
 * Hace scroll a la sección indicada en el hash ("/#destinos").
 * El scroll al inicio en cambios de página lo maneja el layout al terminar la transición.
 */
export function ScrollManager() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (hash) scrollToId(decodeURIComponent(hash.slice(1)))
  }, [hash, key])

  return null
}
