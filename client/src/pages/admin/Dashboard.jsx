import { Users, UserSquare2, BookOpen, Layers, ClipboardList, CalendarCheck } from 'lucide-react'
import useFetch from '../../hooks/useFetch'
import { Card, PageHeader, StatCard, Async, BarChart, LineChart } from '../../components/ui'

export default function AdminDashboard() {
  const stats = useFetch('/analytics/dashboard')
  const byCourse = useFetch('/analytics/enrollments-by-course')
  const byDept = useFetch('/analytics/enrollments-by-department')
  const trend = useFetch('/analytics/attendance-trend', { days: 30 })
  const attCourse = useFetch('/analytics/attendance-by-course')
  const s = stats.data

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="University overview" />
      <Async state={stats} isEmpty={false}>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="Active students" value={s?.students} icon={Users} />
          <StatCard label="Active faculty" value={s?.faculty} icon={UserSquare2} tone="navy" />
          <StatCard label="Courses" value={s?.courses} icon={BookOpen} tone="amber" />
          <StatCard label="Sections" value={s?.sections} icon={Layers} tone="navy" />
          <StatCard label="Enrollments" value={s?.enrollments} icon={ClipboardList} tone="green" />
          <StatCard label={`Today's attendance (${s?.todayAttendance.marked} marked)`} value={s?.todayAttendance.marked ? `${s.todayAttendance.percentage}%` : 'No data'} icon={CalendarCheck} tone="green" />
        </div>
      </Async>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Attendance trend (last 30 days, %)">
          <Async state={trend} emptyTitle="No attendance yet"><LineChart data={trend.data || []} labelKey="date" valueKey="percentage" /></Async>
        </Card>
        <Card title="Attendance by course (%)">
          <Async state={attCourse} emptyTitle="No attendance yet"><BarChart data={attCourse.data || []} labelKey="code" valueKey="percentage" suffix="%" max={100} /></Async>
        </Card>
        <Card title="Enrollments by course">
          <Async state={byCourse} emptyTitle="No enrollments yet"><BarChart data={byCourse.data || []} labelKey="code" valueKey="enrolled" /></Async>
        </Card>
        <Card title="Enrollments by department">
          <Async state={byDept} emptyTitle="No enrollments yet"><BarChart data={byDept.data || []} labelKey="department" valueKey="enrollments" /></Async>
        </Card>
      </div>
    </>
  )
}
