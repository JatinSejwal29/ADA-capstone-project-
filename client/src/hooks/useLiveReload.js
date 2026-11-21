import { useEffect } from 'react'

// Re-runs `reload` when a real-time notification of one of the given types arrives.
export default function useLiveReload(reload, types) {
  useEffect(() => {
    const handler = (e) => { if (types.includes(e.detail.type)) reload() }
    window.addEventListener('campus:notification', handler)
    return () => window.removeEventListener('campus:notification', handler)
  }, [reload, types])
}
