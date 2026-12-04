import { useCallback, useEffect, useState } from 'react'

/**
 * Loads data once on mount and again whenever `reload` is called.
 *
 * @param {() => Promise<T>} load  must be stable (define it outside the
 *   component, or wrap it in useCallback)
 * @returns {{ data: T | null, error: string, loading: boolean, reload: () => Promise<void> }}
 */
export function useApiData(load) {
  const [state, setState] = useState({ data: null, error: '', loading: true })

  const reload = useCallback(
    () =>
      load().then(
        (data) => setState({ data, error: '', loading: false }),
        (error) =>
          setState((previous) => ({
            data: previous.data,
            error: error.message,
            loading: false,
          })),
      ),
    [load],
  )

  useEffect(() => {
    let cancelled = false

    load().then(
      (data) => {
        if (!cancelled) setState({ data, error: '', loading: false })
      },
      (error) => {
        if (!cancelled) setState({ data: null, error: error.message, loading: false })
      },
    )

    return () => {
      cancelled = true
    }
  }, [load])

  return { ...state, reload }
}
