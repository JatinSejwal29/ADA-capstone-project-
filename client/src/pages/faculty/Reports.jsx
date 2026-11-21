import { useMemo, useState } from 'react'
import useFetch from '../../hooks/useFetch'
import { Card, PageHeader, Async, Table, Badge, Field } from '../../components/ui'

export default function LowAttendance() {
  const [threshold, setThreshold] = useState(75)
  const [section, setSection] = useState('')
  const sections = useFetch('/attendance/my-sections')
  const params = useMemo(() => ({ threshold, ...(section && { section }) }), [threshold, section])
  const report = useFetch('/attendance/reports/low', params)

  return (
    <>
      <PageHeader title="Low Attendance Report" subtitle="Students below the attendance threshold" />
      <Card>
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <Field label="Threshold (%)"><input className="input" type="number" min="1" max="100" value={threshold} onChange={(e) => setThreshold(e.target.value)} /></Field>
          <Field label="Section">
            <select className="input" value={section} onChange={(e) => setSection(e.target.value)}>
              <option value="">All my sections</option>
              {(sections.data || []).map((s) => <option key={s._id} value={s._id}>{s.course?.code} - Section {s.name}</option>)}
            </select>
          </Field>
        </div>
        <Async state={report} emptyTitle="No low attendance" emptyMessage="Every student is at or above the threshold.">
          <Table columns={[
            { label: 'Roll no.', render: (r) => r.student.rollNumber },
            { label: 'Student', render: (r) => r.student.name },
            { label: 'Course', render: (r) => `${r.course.code} - ${r.course.title}` },
            { label: 'Attended', render: (r) => `${r.attended} / ${r.total}` },
            { label: 'Percentage', render: (r) => <Badge tone="red">{r.percentage}%</Badge> },
          ]} rows={(report.data || []).map((r, i) => ({ ...r, _id: i }))} />
        </Async>
      </Card>
    </>
  )
}
