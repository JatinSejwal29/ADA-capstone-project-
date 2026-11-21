import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { GraduationCap, Loader2, ShieldCheck, Sparkles, UserCheck, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { errorMessage } from '../services/api'
import { Field } from '../components/ui'
import { homeFor } from '../components/ProtectedRoute'

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@campus.edu', icon: ShieldCheck },
  { label: 'Faculty', email: 'anita.sharma@campus.edu', icon: UserCheck },
  { label: 'Student', email: 'aarav@student.campus.edu', icon: Users },
]

export function AuthShell({ title, children, footer }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#071426] via-navy-900 to-[#112d57] p-4">
      {/* Ambient animated background orbs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl animate-float" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-[28rem] w-[28rem] rounded-full bg-indigo-500/20 blur-3xl animate-float-reverse" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md animate-fade-up">
        <div className="rounded-2xl border border-white/15 bg-white/95 p-8 shadow-2xl shadow-black/35 backdrop-blur-xl">
          <div className="mb-6 flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-blue-500 text-white shadow-lg shadow-blue-600/30">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-navy-900">Campus Management</h1>
              <p className="text-sm text-slate-500">{title}</p>
            </div>
          </div>
          {children}
          <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
        </div>
      </div>
    </div>
  )
}

export default function Login() {
  const { user, login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={homeFor(user.role)} replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const u = await login(form.email, form.password)
      toast.success(`Welcome back, ${u.name}`)
      navigate(homeFor(u.role))
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const fillDemo = (email) => setForm({ email, password: 'Password@123' })

  return (
    <AuthShell
      title="Sign in to your account"
      footer={<>New student? <Link className="font-semibold text-brand-600 hover:underline" to="/register">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email">
          <input className="input" type="email" placeholder="you@campus.edu" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password">
          <input className="input" type="password" placeholder="••••••••" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button className="btn-primary w-full" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {busy ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <p className="mb-2.5 flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-brand-500" /> Quick demo fill
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map(({ label, email, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => fillDemo(email)}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-600 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:text-brand-600"
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  )
}
