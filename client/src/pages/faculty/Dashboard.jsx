import { Link } from 'react-router-dom'
import { Layers, Users, CalendarCheck, Clock } from 'lucide-react'
import useFetch from '../../hooks/useFetch'
import { Card, DashboardHero, StatCard, Async, Table, Badge } from '../../components/ui'

export default function FacultyDashboard() {
  const stats = useFetch('/analytics/faculty-dashboard')
  const sections = useFetch('/attendance/my-sections')
  const low = useFetch('/attendance/reports/low')
  const s = stats.data

  return (
    <>
      <DashboardHero
        title="Faculty Dashboard"
        subtitle="Track your assigned classes, daily attendance, and student alerts"
        badge="Faculty Workspace · Live"
        action={<Link className="btn-primary" to="/faculty/attendance"><CalendarCheck className="h-4 w-4" /> Mark attendance</Link>}
      />
      <Async state={stats} isEmpty={false}>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard delay={0} label="My sections" value={s?.sections} icon={Layers} />
          <StatCard delay={75} label="My students" value={s?.students} icon={Users} tone="navy" />
          <StatCard delay={150} label="Marked today" value={s?.sectionsMarkedToday} icon={CalendarCheck} tone="green" />
          <StatCard delay={225} label="Pending today" value={s?.sectionsPendingToday} icon={Clock} tone="amber" />
        </div>
      </Async>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card delay={200} title="Assigned sections">
          <Async state={sections} emptyTitle="No sections assigned" emptyMessage="Ask an admin to assign you to a course section.">
            <Table columns={[
              { label: 'Course', render: (r) => `${r.course?.code} - ${r.course?.title}` },
              { label: 'Section', key: 'name' },
              { label: 'Students', key: 'enrolledCount' },
            ]} rows={sections.data || []} />
          </Async>
        </Card>
        <Card delay={280} title="Students below 75% attendance" action={<Link className="text-sm font-medium text-brand-600 hover:underline" to="/faculty/reports">View all</Link>}>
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
