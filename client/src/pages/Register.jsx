import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { errorMessage } from '../services/api'
import { Field } from '../components/ui'
import { homeFor } from '../components/ProtectedRoute'
import { AuthShell } from './Login'

export default function Register() {
  const { user, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '', department: '', semester: '1' })
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={homeFor(user.role)} replace />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const u = await register({ ...form, semester: Number(form.semester) })
      toast.success('Account created')
      navigate(homeFor(u.role))
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Student registration" footer={<>Already registered? <Link className="text-brand-600 hover:underline" to="/login">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Full name"><input className="input" required minLength={2} value={form.name} onChange={set('name')} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
        <Field label="Password (min 6 characters)"><input className="input" type="password" required minLength={6} value={form.password} onChange={set('password')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Roll number"><input className="input" required value={form.rollNumber} onChange={set('rollNumber')} /></Field>
          <Field label="Semester"><input className="input" type="number" min="1" max="12" required value={form.semester} onChange={set('semester')} /></Field>
        </div>
        <Field label="Department"><input className="input" required value={form.department} onChange={set('department')} /></Field>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      </form>
    </AuthShell>
  )
}
