import { useEffect, useState } from 'react'

// ========== Load data from a service ==========
// Usage: const { data, isLoading, error } = useAsyncData(getMenuItems)

export function useAsyncData(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, isLoading: true, error: null })

  useEffect(() => {
    let isActive = true
    setState((previous) => ({ ...previous, isLoading: true, error: null }))

    loader()
      .then((data) => {
        if (isActive) setState({ data, isLoading: false, error: null })
      })
      .catch((error) => {
        if (isActive) setState({ data: null, isLoading: false, error })
      })

    return () => {
      isActive = false
    }
  }, dependencies)

  return state
}
