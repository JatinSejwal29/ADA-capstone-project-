import { useMemo, useState } from 'react'
import useFetch from '../../hooks/useFetch'
import useLiveReload from '../../hooks/useLiveReload'
import { Badge, Card, PageHeader, Async, Table, ProgressBar, Pagination } from '../../components/ui'

const TYPES = ['attendance']

export default function StudentAttendance() {
  const summary = useFetch('/student/attendance/summary')
  const [page, setPage] = useState(1)
  const [course, setCourse] = useState('')
  const params = useMemo(() => ({ page, limit: 10, ...(course && { course }) }), [page, course])
  const records = useFetch('/student/attendance', params)
  useLiveReload(summary.reload, TYPES)
  useLiveReload(records.reload, TYPES)
  const subjects = summary.data?.subjects || []

  return (
    <>
      <PageHeader title="My Attendance" subtitle={summary.data?.overall != null ? `Overall: ${summary.data.overall}% (minimum ${summary.data.threshold}%)` : 'Subject-wise attendance'} />
      <Card title="Subject-wise attendance" className="mb-6">
        <Async state={summary} isEmpty={subjects.length === 0} emptyTitle="No attendance recorded" emptyMessage="Attendance will appear after your faculty marks it.">
          <div className="grid gap-5 md:grid-cols-2">
            {subjects.map((s) => (
              <div key={s.course._id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{s.course.code} - {s.course.title}</span>
                  <Badge tone={s.isLow ? 'red' : 'green'}>{s.percentage}%</Badge>
                </div>
                <ProgressBar value={s.percentage} low={s.isLow} />
                <p className="mt-1 text-xs text-slate-500">{s.present} present · {s.late} late · {s.absent} absent · {s.total} classes</p>
              </div>
            ))}
          </div>
        </Async>
      </Card>
      <Card title="Attendance history" action={
        <select className="input !w-auto" value={course} onChange={(e) => { setPage(1); setCourse(e.target.value) }}>
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s.course._id} value={s.course._id}>{s.course.code}</option>)}
        </select>}>
        <Async state={records} emptyTitle="No records">
          <Table columns={[
            { label: 'Date', render: (r) => new Date(r.date).toLocaleDateString(undefined, { timeZone: 'UTC' }) },
            { label: 'Course', render: (r) => `${r.course?.code} - ${r.course?.title}` },
            { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
            { label: 'Remarks', render: (r) => r.remarks || '-' },
          ]} rows={records.data || []} />
          <Pagination meta={records.meta} onPage={setPage} />
        </Async>
      </Card>
    </>
  )
}
