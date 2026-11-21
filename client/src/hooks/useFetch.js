import { useCallback, useEffect, useState } from 'react'
import api, { errorMessage } from '../services/api'

// Loads data from an endpoint and exposes loading / error state and a reload function.
// params should be a stable (memoized) object or primitive-only object.
export default function useFetch(url, params, { skip = false } = {}) {
  const [state, setState] = useState({ data: null, meta: null, loading: !skip, error: null })
  const key = JSON.stringify(params || {})

  const load = useCallback(async () => {
    if (skip || !url) return
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const res = await api.get(url, { params: JSON.parse(key) })
      setState({ data: res.data.data, meta: res.data.meta || null, loading: false, error: null })
    } catch (err) {
      setState({ data: null, meta: null, loading: false, error: errorMessage(err) })
    }
  }, [url, key, skip])

  useEffect(() => { load() }, [load])

  return { ...state, reload: load }
}
