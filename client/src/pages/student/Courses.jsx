import useFetch from '../../hooks/useFetch'
import { Card, PageHeader, Async, Table } from '../../components/ui'

export default function StudentCourses() {
  const state = useFetch('/student/courses')
  return (
    <>
      <PageHeader title="My Courses" subtitle="Courses you are currently enrolled in" />
      <Card>
        <Async state={state} emptyTitle="Not enrolled yet" emptyMessage="Your enrolled courses will appear here once an admin enrolls you.">
          <Table columns={[
            { label: 'Code', render: (r) => r.course?.code },
            { label: 'Course', render: (r) => r.course?.title },
            { label: 'Credits', render: (r) => r.course?.credits },
            { label: 'Section', render: (r) => r.section?.name },
            { label: 'Faculty', render: (r) => r.section?.faculty?.user?.name },
            { label: 'Room', render: (r) => r.section?.room || '-' },
            { label: 'Schedule', render: (r) => (r.section?.schedule || []).map((s) => `${s.day} ${s.startTime}-${s.endTime}`).join(', ') || '-' },
          ]} rows={state.data || []} />
        </Async>
      </Card>
    </>
  )
}
