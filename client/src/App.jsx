import { useEffect, useState } from 'react'
import { GraduationCap, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import api from './services/api'

// Phase 1 placeholder: confirms the client can reach the API.
function App() {
  const [status, setStatus] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    api
      .get('/health')
      .then((res) => setStatus({ loading: false, data: res.data.data, error: null }))
      .catch((err) => setStatus({ loading: false, data: null, error: err.message }))
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
        <div className="mb-6 flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-brand-600" />
          <h1 className="text-xl font-semibold text-navy-900">Campus Management System</h1>
        </div>
        {status.loading && (
          <p className="flex items-center gap-2 text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking API...
          </p>
        )}
        {status.error && (
          <p className="flex items-center gap-2 text-red-600">
            <XCircle className="h-4 w-4" /> API unreachable: {status.error}
          </p>
        )}
        {status.data && (
          <p className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> API running · database {status.data.database}
          </p>
        )}
      </div>
    </div>
  )
}

export default App
