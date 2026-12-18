import { useCallback, useEffect, useState } from 'react'

// ========== Load data for an admin page ==========
// Like useAsyncData, plus reload() after a change and setData() for instant updates.
// While reloading, the old data stays on screen (no flashing empty tables).

export function useResource(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, isLoading: true, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let isActive = true
    setState((previous) => ({ ...previous, isLoading: true, error: null }))

    loader()
      .then((data) => isActive && setState({ data, isLoading: false, error: null }))
      .catch((error) => isActive && setState((previous) => ({ ...previous, isLoading: false, error })))

    return () => {
      isActive = false
    }
  }, [...dependencies, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  const setData = useCallback((update) => {
    setState((previous) => ({ ...previous, data: typeof update === 'function' ? update(previous.data) : update }))
  }, [])

  return { ...state, reload, setData }
}
