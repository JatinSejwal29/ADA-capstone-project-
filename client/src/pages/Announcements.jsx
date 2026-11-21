import { useMemo, useState } from 'react'
import { Megaphone, Plus, Trash2 } from 'lucide-react'
import api, { errorMessage } from '../services/api'
import useFetch from '../hooks/useFetch'
import useLiveReload from '../hooks/useLiveReload'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Badge, Card, PageHeader, Async, Pagination, Modal, Field } from '../components/ui'

const TYPES = ['announcement']

function Composer({ role, onDone, onClose }) {
  const toast = useToast()
  const [form, setForm] = useState({ title: '', message: '', scope: role === 'admin' ? 'university' : 'section', target: '' })
  const [busy, setBusy] = useState(false)
  const isAdmin = role === 'admin'

  // Admin picks from all sections/courses; faculty only from their own sections.
  const sectionsState = useFetch(isAdmin ? '/sections' : '/attendance/my-sections', isAdmin ? { limit: 100 } : undefined)
  const sections = useMemo(() => sectionsState.data || [], [sectionsState.data])
  const courses = useMemo(() => {
    const map = new Map(sections.map((s) => [s.course?._id, s.course]))
    return [...map.values()].filter(Boolean)
  }, [sections])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value, ...(k === 'scope' && { target: '' }) })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const body = { title: form.title, message: form.message, scope: form.scope }
      if (form.scope === 'course') body.course = form.target
      if (form.scope === 'section') body.section = form.target
      await api.post('/announcements', body)
      toast.success('Announcement published')
      onDone()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="New announcement" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Title"><input className="input" required maxLength={150} value={form.title} onChange={set('title')} /></Field>
        <Field label="Message"><textarea className="input" rows={4} required maxLength={2000} value={form.message} onChange={set('message')} /></Field>
        <Field label="Audience">
          <select className="input" value={form.scope} onChange={set('scope')}>
            {isAdmin && <option value="university">Whole university</option>}
            <option value="course">A course</option>
            <option value="section">A section</option>
          </select>
        </Field>
        {form.scope !== 'university' && (
          <Field label={form.scope === 'course' ? 'Course' : 'Section'}>
            <select className="input" required value={form.target} onChange={set('target')} disabled={sectionsState.loading}>
              <option value="">Select...</option>
              {form.scope === 'course'
                ? courses.map((c) => <option key={c._id} value={c._id}>{c.code} - {c.title}</option>)
                : sections.map((s) => <option key={s._id} value={s._id}>{s.course?.code} - Section {s.name}</option>)}
            </select>
          </Field>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? 'Publishing...' : 'Publish'}</button>
        </div>
      </form>
    </Modal>
  )
}

// Shared by all roles: everyone reads, admin/faculty can publish.
export default function Announcements() {
  const { user } = useAuth()
  const toast = useToast()
  const [page, setPage] = useState(1)
  const [scope, setScope] = useState('')
  const [composing, setComposing] = useState(false)
  const params = useMemo(() => ({ page, limit: 6, ...(scope && { scope }) }), [page, scope])
  const state = useFetch('/announcements', params)
  useLiveReload(state.reload, TYPES)
  const canPublish = user.role !== 'student'

  const remove = async (id) => {
    try {
      await api.delete(`/announcements/${id}`)
      toast.success('Announcement deleted')
      state.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <PageHeader title="Announcements" subtitle="University, course and section updates"
        action={canPublish && <button className="btn-primary" onClick={() => setComposing(true)}><Plus className="h-4 w-4" /> New announcement</button>} />
      <div className="mb-4">
        <select className="input !w-auto" value={scope} onChange={(e) => { setPage(1); setScope(e.target.value) }}>
          <option value="">All audiences</option>
          <option value="university">University</option>
          <option value="course">Course</option>
          <option value="section">Section</option>
        </select>
      </div>
      <Async state={state} emptyTitle="No announcements" emptyMessage="Nothing has been published for you yet.">
        <div className="space-y-3">
          {(state.data || []).map((a) => (
            <Card key={a._id}>
              <div className="flex items-start gap-3">
                <Megaphone className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-navy-900">{a.title}</h3>
                    <Badge>{a.scope}</Badge>
                    {a.course && <span className="text-xs text-slate-500">{a.course.code}</span>}
                    {a.section && <span className="text-xs text-slate-500">Section {a.section.name}</span>}
                  </div>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{a.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{a.author?.name} · {new Date(a.createdAt).toLocaleString()}</p>
                </div>
                {(user.role === 'admin' || a.author?._id === user._id) && canPublish && (
                  <button className="btn-secondary !px-2 text-red-600" title="Delete" onClick={() => remove(a._id)}><Trash2 className="h-4 w-4" /></button>
                )}
              </div>
            </Card>
          ))}
        </div>
        <Pagination meta={state.meta} onPage={setPage} />
      </Async>
      {composing && <Composer role={user.role} onClose={() => setComposing(false)} onDone={() => { setComposing(false); state.reload() }} />}
    </>
  )
}
