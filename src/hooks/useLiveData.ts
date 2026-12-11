import { useEffect } from 'react'
import { subscribeToTables, type TableName } from '@/services/mock-db'

/**
 * Llama a `reload` cuando cambian los datos de esas tablas, aunque el cambio
 * se haya hecho en otra pestaña (p. ej. el panel administrador).
 * También recarga al volver a la pestaña, por si algo cambió mientras no estaba visible.
 */
export function useLiveData(tables: TableName[], reload: () => void) {
  const key = tables.join(',')

  useEffect(() => {
    const unsubscribe = subscribeToTables(key.split(',') as TableName[], reload)
    const onVisible = () => {
      if (document.visibilityState === 'visible') reload()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [key, reload])
}
