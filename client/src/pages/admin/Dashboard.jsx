import { Link } from 'react-router-dom'
import { Users, UserSquare2, BookOpen, Layers, ClipboardList, CalendarCheck, Plus } from 'lucide-react'
import useFetch from '../../hooks/useFetch'
import { Card, DashboardHero, StatCard, Async, BarChart, LineChart } from '../../components/ui'

export default function AdminDashboard() {
  const stats = useFetch('/analytics/dashboard')
  const byCourse = useFetch('/analytics/enrollments-by-course')
  const byDept = useFetch('/analytics/enrollments-by-department')
  const trend = useFetch('/analytics/attendance-trend', { days: 30 })
  const attCourse = useFetch('/analytics/attendance-by-course')
  const s = stats.data

  return (
    <>
      <DashboardHero
        title="Admin Dashboard"
        subtitle="Real-time campus analytics, enrollments, and attendance insights"
        badge="Campus Overview · Live"
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/students" className="btn-primary"><Plus className="h-4 w-4" /> Manage Students</Link>
            <Link to="/admin/announcements" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:bg-white/20">
              Announcements
            </Link>
          </div>
        }
      />
      <Async state={stats} isEmpty={false}>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard delay={0} label="Active students" value={s?.students} icon={Users} />
          <StatCard delay={70} label="Active faculty" value={s?.faculty} icon={UserSquare2} tone="navy" />
          <StatCard delay={140} label="Courses" value={s?.courses} icon={BookOpen} tone="amber" />
          <StatCard delay={210} label="Sections" value={s?.sections} icon={Layers} tone="navy" />
          <StatCard delay={280} label="Enrollments" value={s?.enrollments} icon={ClipboardList} tone="green" />
          <StatCard delay={350} label={`Today's attendance (${s?.todayAttendance.marked} marked)`} value={s?.todayAttendance.marked ? `${s.todayAttendance.percentage}%` : 'No data'} icon={CalendarCheck} tone="green" />
        </div>
      </Async>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card delay={180} title="Attendance trend (last 30 days, %)">
          <Async state={trend} emptyTitle="No attendance yet"><LineChart data={trend.data || []} labelKey="date" valueKey="percentage" /></Async>
        </Card>
        <Card delay={250} title="Attendance by course (%)">
          <Async state={attCourse} emptyTitle="No attendance yet"><BarChart data={attCourse.data || []} labelKey="code" valueKey="percentage" suffix="%" max={100} /></Async>
        </Card>
        <Card delay={320} title="Enrollments by course">
          <Async state={byCourse} emptyTitle="No enrollments yet"><BarChart data={byCourse.data || []} labelKey="code" valueKey="enrolled" /></Async>
        </Card>
        <Card delay={390} title="Enrollments by department">
          <Async state={byDept} emptyTitle="No enrollments yet"><BarChart data={byDept.data || []} labelKey="department" valueKey="enrollments" /></Async>
        </Card>
      </div>
    </>
  )
}
