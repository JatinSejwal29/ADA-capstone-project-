import { Link } from 'react-router-dom'
import { BookOpen, Percent, AlertTriangle, Megaphone } from 'lucide-react'
import useFetch from '../../hooks/useFetch'
import useLiveReload from '../../hooks/useLiveReload'
import { Card, DashboardHero, CircularGauge, StatCard, Async, Badge, ProgressBar, EmptyState } from '../../components/ui'

const TYPES = ['attendance', 'announcement', 'enrollment']

export default function StudentDashboard() {
  const state = useFetch('/student/dashboard')
  useLiveReload(state.reload, TYPES)
  const d = state.data

  return (
    <>
      <DashboardHero
        title={d ? `Welcome back, ${d.student.name}` : 'Student Dashboard'}
        subtitle={d ? `${d.student.rollNumber} · ${d.student.department} · Semester ${d.student.semester}` : 'Loading your academic summary...'}
        badge="Student Portal · Live"
        right={d && <CircularGauge value={d.overallAttendance} label="Overall" />}
      />
      <Async state={state} isEmpty={false}>
        {d && (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard delay={0} label="Enrolled courses" value={d.enrolledCourses} icon={BookOpen} />
              <StatCard delay={80} label="Overall attendance" value={d.overallAttendance === null ? 'No data' : `${d.overallAttendance}%`} icon={Percent} tone={d.overallAttendance !== null && d.overallAttendance < 75 ? 'red' : 'green'} />
              <StatCard delay={160} label="Low-attendance subjects" value={d.lowAttendanceSubjects.length} icon={AlertTriangle} tone={d.lowAttendanceSubjects.length ? 'red' : 'navy'} />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card delay={220} title="Attendance warnings" action={<Link className="text-sm font-medium text-brand-600 hover:underline" to="/student/attendance">Details</Link>}>
                {d.lowAttendanceSubjects.length === 0 ? <EmptyState title="No warnings" message="Your attendance is healthy in every subject." /> : (
                  <ul className="space-y-4">
                    {d.lowAttendanceSubjects.map((s) => (
                      <li key={s.course._id}>
                        <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-slate-700">{s.course.code} - {s.course.title}</span><Badge tone="red">{s.percentage}%</Badge></div>
                        <ProgressBar value={s.percentage} low />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card delay={300} title="Recent announcements" action={<Link className="text-sm font-medium text-brand-600 hover:underline" to="/student/announcements">View all</Link>}>
                {d.recentAnnouncements.length === 0 ? <EmptyState title="No announcements" /> : (
                  <ul className="divide-y divide-slate-100">
                    {d.recentAnnouncements.map((a) => (
                      <li key={a._id} className="flex gap-3 py-3 transition-colors hover:bg-slate-50/70">
                        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                        <div><p className="text-sm font-semibold text-navy-900">{a.title} <Badge>{a.scope}</Badge></p><p className="mt-0.5 text-sm text-slate-600">{a.message}</p></div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}
      </Async>
    </>
  )
}
