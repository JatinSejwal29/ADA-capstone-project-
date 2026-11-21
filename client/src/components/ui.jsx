import { AlertTriangle, Inbox, X, ChevronLeft, ChevronRight } from 'lucide-react'

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold tracking-tight text-navy-900">{title}</h2>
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
        <h1 className="text-2xl font-bold tracking-tight text-navy-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, tone = 'blue' }) {
  const tones = {
    blue: 'from-blue-600 to-blue-500 shadow-blue-500/25',
    green: 'from-emerald-600 to-teal-500 shadow-emerald-500/25',
    amber: 'from-amber-500 to-orange-500 shadow-amber-500/25',
    red: 'from-red-600 to-rose-500 shadow-red-500/25',
    navy: 'from-navy-900 to-navy-800 shadow-navy-900/25',
  }
  return (
    <div className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
      <div className={`rounded-xl bg-gradient-to-br p-3.5 text-white shadow-md transition-transform duration-200 group-hover:scale-105 ${tones[tone]}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight text-navy-900">{value ?? '-'}</p>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      </div>
    </div>
  )
}

export function Loading({ label = 'Loading...' }) {
  return (
    <div className="space-y-3 py-6" aria-label={label}>
      <div className="skeleton h-5 w-1/3 rounded-lg" />
      <div className="skeleton h-10 w-full rounded-xl" />
      <div className="skeleton h-10 w-5/6 rounded-xl" />
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center gap-2 py-10 text-center">
      <div className="rounded-full bg-red-50 p-3 text-red-500"><AlertTriangle className="h-7 w-7" /></div>
      <p className="text-sm font-medium text-red-700">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-secondary mt-1">Try again</button>}
    </div>
  )
}

export function EmptyState({ title = 'Nothing here yet', message }) {
  return (
    <div className="flex flex-col items-center gap-1.5 py-10 text-center text-slate-500">
      <div className="rounded-full bg-slate-100 p-3 text-slate-400"><Inbox className="h-7 w-7" /></div>
      <p className="font-semibold text-slate-700">{title}</p>
      {message && <p className="max-w-sm text-sm text-slate-500">{message}</p>}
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
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${badgeTones[t]}`}>{children}</span>
}

export function Table({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-100">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
            {columns.map((c) => <th key={c.label} className="whitespace-nowrap px-4 py-3 font-semibold">{c.label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => (
            <tr key={row._id || i} className="transition-colors duration-150 hover:bg-blue-50/40">
              {columns.map((c) => <td key={c.label} className="whitespace-nowrap px-4 py-3 text-slate-700">{c.render ? c.render(row) : row[c.key]}</td>)}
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
      <span>Page <strong className="text-navy-900">{meta.page}</strong> of {meta.pages} · {meta.total} total</span>
      <div className="flex gap-2">
        <button className="btn-secondary" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}><ChevronLeft className="h-4 w-4" /></button>
        <button className="btn-secondary" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  )
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/55 p-4 backdrop-blur-xs" onClick={onClose}>
      <div className="animate-scale-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-bold text-navy-900">{title}</h3>
          <button className="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function ProgressBar({ value, low }) {
  const color = low ? 'from-red-500 to-rose-500' : value >= 85 ? 'from-emerald-500 to-teal-500' : 'from-brand-600 to-blue-400'
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className={`animate-grow-bar h-full rounded-full bg-gradient-to-r ${color}`} style={{ width: `${Math.min(value || 0, 100)}%` }} />
    </div>
  )
}

// Animated horizontal bar chart.
export function BarChart({ data, labelKey, valueKey, suffix = '', max }) {
  const top = max ?? Math.max(...data.map((d) => d[valueKey]), 1)
  return (
    <ul className="space-y-3.5">
      {data.map((d, idx) => (
        <li key={d[labelKey]} className="group">
          <div className="mb-1.5 flex justify-between text-xs text-slate-600">
            <span className="font-medium text-slate-700">{d[labelKey]}</span>
            <span className="font-bold text-navy-900">{d[valueKey]}{suffix}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="animate-grow-bar h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-400 transition-all duration-300 group-hover:brightness-110"
              style={{ width: `${(d[valueKey] / top) * 100}%`, animationDelay: `${idx * 60}ms` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

// Smooth SVG area + line chart for percentages over time.
export function LineChart({ data, labelKey, valueKey }) {
  const w = 600, h = 190, pad = 26
  const step = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0
  const pts = data.map((d, i) => [pad + i * step, h - pad - (d[valueKey] / 100) * (h - pad * 2)])
  const line = pts.map((p) => p.join(',')).join(' ')
  const area = pts.length ? `${pad},${h - pad} ${line} ${pts[pts.length - 1][0]},${h - pad}` : ''
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 50, 100].map((v) => {
          const y = h - pad - (v / 100) * (h - pad * 2)
          return (
            <g key={v}>
              <line x1={pad} x2={w - pad} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
              <text x={0} y={y + 4} fontSize="10" fill="#94a3b8">{v}%</text>
            </g>
          )
        })}
        {area && <polygon points={area} fill="url(#areaGrad)" />}
        <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={line} />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="#ffffff" stroke="#1d4ed8" strokeWidth="2.5" className="cursor-pointer transition-all hover:r-6">
            <title>{`${data[i][labelKey]}: ${data[i][valueKey]}%`}</title>
          </circle>
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-xs font-medium text-slate-400">
        <span>{data[0]?.[labelKey]}</span>
        <span>{data.at(-1)?.[labelKey]}</span>
      </div>
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  )
}
