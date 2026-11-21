import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../services/api'
import useFetch from '../../hooks/useFetch'
import { useToast } from '../../context/ToastContext'
import { Card, PageHeader, Async, Field, Badge } from '../../components/ui'

export default function StudentProfile() {
  const toast = useToast()
  const state = useFetch('/student/profile')
  const [form, setForm] = useState({ phone: '', address: '', dateOfBirth: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const p = state.data?.profile
    if (p) setForm({ phone: p.phone || '', address: p.address || '', dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '' })
  }, [state.data])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''))
      await api.put('/student/profile', body)
      toast.success('Profile updated')
      state.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const p = state.data?.profile
  const u = state.data?.user
  const readonly = p && [['Name', u.name], ['Email', u.email], ['Roll number', p.rollNumber], ['Department', p.department], ['Semester', p.semester]]

  return (
    <>
      <PageHeader title="My Profile" subtitle="Your academic details and contact information" />
      <Async state={state} isEmpty={false}>
        {p && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Academic details">
              <dl className="space-y-3 text-sm">
                {readonly.map(([k, v]) => <div key={k} className="flex justify-between border-b border-slate-100 pb-2"><dt className="text-slate-500">{k}</dt><dd className="font-medium text-slate-800">{v}</dd></div>)}
                <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd><Badge>{p.status}</Badge></dd></div>
              </dl>
            </Card>
            <Card title="Contact details">
              <form onSubmit={save} className="space-y-4">
                <Field label="Phone"><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
                <Field label="Date of birth"><input className="input" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} /></Field>
                <Field label="Address"><textarea className="input" rows={3} maxLength={250} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
                <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
              </form>
            </Card>
          </div>
        )}
      </Async>
    </>
  )
}
