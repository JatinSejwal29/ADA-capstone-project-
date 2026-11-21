import { useEffect, useMemo, useState } from 'react'
import { Save, CheckCheck } from 'lucide-react'
import api, { errorMessage } from '../../services/api'
import useFetch from '../../hooks/useFetch'
import { useToast } from '../../context/ToastContext'
import { Card, PageHeader, Async, Field, Table } from '../../components/ui'

const STATUSES = ['present', 'late', 'absent']
const today = () => new Date().toISOString().slice(0, 10)

export default function FacultyAttendance() {
  const toast = useToast()
  const sections = useFetch('/attendance/my-sections')
  const [sectionId, setSectionId] = useState('')
  const [date, setDate] = useState(today())
  const [marks, setMarks] = useState({}) // studentId -> status
  const [saving, setSaving] = useState(false)

  const rosterUrl = sectionId ? `/attendance/sections/${sectionId}/roster` : null
  const params = useMemo(() => ({ date }), [date])
  const roster = useFetch(rosterUrl, params, { skip: !sectionId })

  // Start from what is already saved for that day.
  useEffect(() => {
    if (!roster.data) return
    setMarks(Object.fromEntries(roster.data.students.filter((s) => s.status).map((s) => [s.student._id, s.status])))
  }, [roster.data])

  const students = roster.data?.students || []
  const markAll = (status) => setMarks(Object.fromEntries(students.map((s) => [s.student._id, status])))

  const save = async () => {
    const created = students.filter((s) => !s.attendanceId && marks[s.student._id]).map((s) => ({ student: s.student._id, status: marks[s.student._id] }))
    const changed = students.filter((s) => s.attendanceId && marks[s.student._id] && marks[s.student._id] !== s.status)
    if (!created.length && !changed.length) return toast.info('Nothing to save')
    setSaving(true)
    try {
      if (created.length) await api.post('/attendance', { section: sectionId, date, records: created })
      await Promise.all(changed.map((s) => api.put(`/attendance/${s.attendanceId}`, { status: marks[s.student._id] })))
      toast.success('Attendance saved')
      roster.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Mark Attendance" subtitle="Choose a section and date, then mark each student" />
      <Card>
        <Async state={sections} emptyTitle="No sections assigned" emptyMessage="Ask an admin to assign you to a course section.">
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            <Field label="Section">
              <select className="input" value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
                <option value="">Select a section...</option>
                {(sections.data || []).map((s) => <option key={s._id} value={s._id}>{s.course?.code} - Section {s.name} ({s.enrolledCount} students)</option>)}
              </select>
            </Field>
            <Field label="Date"><input className="input" type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          </div>

          {sectionId && (
            <Async state={roster} isEmpty={students.length === 0} emptyTitle="No students enrolled" emptyMessage="This section has no enrolled students.">
              <div className="mb-3 flex flex-wrap gap-2">
                <button className="btn-secondary" onClick={() => markAll('present')}><CheckCheck className="h-4 w-4" /> Mark all present</button>
                <button className="btn-primary ml-auto" onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save attendance'}</button>
              </div>
              <Table columns={[
                { label: 'Roll no.', render: (r) => r.student.rollNumber },
                { label: 'Student', render: (r) => r.student.user?.name },
                { label: 'Saved', render: (r) => r.status || 'Not marked' },
                {
                  label: 'Status',
                  render: (r) => (
                    <div className="flex gap-1">
                      {STATUSES.map((st) => {
                        const active = marks[r.student._id] === st
                        const color = st === 'present' ? 'bg-emerald-600' : st === 'late' ? 'bg-amber-500' : 'bg-red-600'
                        return (
                          <button key={st} onClick={() => setMarks((m) => ({ ...m, [r.student._id]: st }))}
                            className={`rounded-md px-3 py-1 text-xs font-medium capitalize ${active ? `${color} text-white` : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{st}</button>
                        )
                      })}
                    </div>
                  ),
                },
              ]} rows={students.map((s) => ({ ...s, _id: s.student._id }))} />
            </Async>
          )}
        </Async>
      </Card>
    </>
  )
}
