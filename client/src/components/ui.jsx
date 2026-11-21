import { AlertTriangle, Inbox, Loader2, X, ChevronLeft, ChevronRight } from 'lucide-react'

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h2 className="text-sm font-semibold text-navy-900">{title}</h2>
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-navy-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, tone = 'blue' }) {
  const tones = { blue: 'bg-blue-50 text-blue-600', green: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600', red: 'bg-red-50 text-red-600', navy: 'bg-slate-100 text-navy-800' }
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`rounded-lg p-3 ${tones[tone]}`}><Icon className="h-5 w-5" /></div>
      <div>
        <p className="text-2xl font-semibold text-navy-900">{value ?? '-'}</p>
        <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      </div>
    </div>
  )
}

export function Loading({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin" /> {label}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <AlertTriangle className="h-8 w-8 text-red-500" />
      <p className="text-sm text-red-700">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-secondary">Try again</button>}
    </div>
  )
}

export function EmptyState({ title = 'Nothing here yet', message }) {
  return (
    <div className="flex flex-col items-center gap-1 py-10 text-center text-slate-500">
      <Inbox className="h-8 w-8 text-slate-300" />
      <p className="font-medium text-slate-600">{title}</p>
      {message && <p className="text-sm">{message}</p>}
    </div>
  )
}

// Renders loading / error / empty states, otherwise the children.
export function Async({ state, children, emptyTitle, emptyMessage, isEmpty }) {
  if (state.loading) return <Loading />
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />
  if (isEmpty ?? (Array.isArray(state.data) && state.data.length === 0)) return <EmptyState title={emptyTitle} message={emptyMessage} />
  return children
}

const badgeTones = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
}
const statusTone = {
  active: 'green', present: 'green', enrolled: 'green', completed: 'blue', late: 'amber', inactive: 'slate',
  absent: 'red', dropped: 'red', graduated: 'blue', university: 'blue', course: 'amber', section: 'green',
  admin: 'blue', faculty: 'amber', student: 'green',
}
export function Badge({ children, tone }) {
  const t = tone || statusTone[String(children).toLowerCase()] || 'slate'
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${badgeTones[t]}`}>{children}</span>
}

export function Table({ columns, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            {columns.map((c) => <th key={c.label} className="whitespace-nowrap px-3 py-2 font-medium">{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row._id || i} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
              {columns.map((c) => <td key={c.label} className="whitespace-nowrap px-3 py-2.5 text-slate-700">{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
      <span>Page {meta.page} of {meta.pages} · {meta.total} total</span>
      <div className="flex gap-2">
        <button className="btn-secondary" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}><ChevronLeft className="h-4 w-4" /></button>
        <button className="btn-secondary" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <h3 className="font-semibold text-navy-900">{title}</h3>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5 text-slate-500" /></button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function ProgressBar({ value, low }) {
  const color = low ? 'bg-red-500' : value >= 85 ? 'bg-emerald-500' : 'bg-blue-500'
  return (
    <div className="h-2 w-full rounded-full bg-slate-100">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(value || 0, 100)}%` }} />
    </div>
  )
}

// Simple horizontal bar chart (no chart library needed).
export function BarChart({ data, labelKey, valueKey, suffix = '', max }) {
  const top = max ?? Math.max(...data.map((d) => d[valueKey]), 1)
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d[labelKey]}>
          <div className="mb-1 flex justify-between text-xs text-slate-600">
            <span>{d[labelKey]}</span><span className="font-medium">{d[valueKey]}{suffix}</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100">
            <div className="h-2.5 rounded-full bg-brand-500" style={{ width: `${(d[valueKey] / top) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

// Simple SVG line chart for percentages over time.
export function LineChart({ data, labelKey, valueKey }) {
  const w = 600, h = 180, pad = 24
  const step = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0
  const pts = data.map((d, i) => [pad + i * step, h - pad - (d[valueKey] / 100) * (h - pad * 2)])
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        {[0, 50, 100].map((v) => {
          const y = h - pad - (v / 100) * (h - pad * 2)
          return <g key={v}><line x1={pad} x2={w - pad} y1={y} y2={y} stroke="#e2e8f0" /><text x={0} y={y + 4} fontSize="10" fill="#94a3b8">{v}</text></g>
        })}
        <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={pts.map((p) => p.join(',')).join(' ')} />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3" fill="#1d4ed8"><title>{`${data[i][labelKey]}: ${data[i][valueKey]}%`}</title></circle>)}
      </svg>
      <div className="flex justify-between text-xs text-slate-400"><span>{data[0]?.[labelKey]}</span><span>{data.at(-1)?.[labelKey]}</span></div>
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  )
}
