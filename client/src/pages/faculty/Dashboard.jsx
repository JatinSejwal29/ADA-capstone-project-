import { Link } from 'react-router-dom'
import { Layers, Users, CalendarCheck, Clock } from 'lucide-react'
import useFetch from '../../hooks/useFetch'
import { Card, PageHeader, StatCard, Async, Table, Badge } from '../../components/ui'

export default function FacultyDashboard() {
  const stats = useFetch('/analytics/faculty-dashboard')
  const sections = useFetch('/attendance/my-sections')
  const low = useFetch('/attendance/reports/low')
  const s = stats.data

  return (
    <>
      <PageHeader title="Faculty Dashboard" subtitle="Your classes at a glance"
        action={<Link className="btn-primary" to="/faculty/attendance"><CalendarCheck className="h-4 w-4" /> Mark attendance</Link>} />
      <Async state={stats} isEmpty={false}>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="My sections" value={s?.sections} icon={Layers} />
          <StatCard label="My students" value={s?.students} icon={Users} tone="navy" />
          <StatCard label="Marked today" value={s?.sectionsMarkedToday} icon={CalendarCheck} tone="green" />
          <StatCard label="Pending today" value={s?.sectionsPendingToday} icon={Clock} tone="amber" />
        </div>
      </Async>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Assigned sections">
          <Async state={sections} emptyTitle="No sections assigned" emptyMessage="Ask an admin to assign you to a course section.">
            <Table columns={[
              { label: 'Course', render: (r) => `${r.course?.code} - ${r.course?.title}` },
              { label: 'Section', key: 'name' },
              { label: 'Students', key: 'enrolledCount' },
            ]} rows={sections.data || []} />
          </Async>
        </Card>
        <Card title="Students below 75% attendance" action={<Link className="text-sm text-brand-600" to="/faculty/reports">View all</Link>}>
          <Async state={low} emptyTitle="All good" emptyMessage="No student is below the attendance threshold.">
            <Table columns={[
              { label: 'Student', render: (r) => `${r.student.name} (${r.student.rollNumber})` },
              { label: 'Course', render: (r) => r.course.code },
              { label: '%', render: (r) => <Badge tone="red">{r.percentage}%</Badge> },
            ]} rows={(low.data || []).slice(0, 6)} />
          </Async>
        </Card>
      </div>
    </>
  )
}
