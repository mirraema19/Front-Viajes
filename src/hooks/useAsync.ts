import { useCallback, useEffect, useState } from 'react'

type State<T> = { key: string; data?: T; error?: unknown }

/**
 * Ejecuta una función async (servicio) y expone { data, loading, error, reload }.
 * `key` identifica la petición: cuando cambia, se vuelve a pedir.
 */
export function useAsync<T>(key: string, fn: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ key: '' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const requestKey = `${key}#${attempt}`
    fn().then(
      (data) => active && setState({ key: requestKey, data }),
      (error: unknown) => active && setState({ key: requestKey, error }),
    )
    return () => {
      active = false
    }
    // `fn` se identifica con `key`, no se incluye para no repetir la petición en cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const loading = state.key !== `${key}#${attempt}`

  return {
    data: loading ? undefined : state.data,
    /** Último resultado disponible aunque se esté recargando (evita parpadeos) */
    staleData: state.data,
    error: loading ? undefined : state.error,
    loading,
    reload,
  }
}
