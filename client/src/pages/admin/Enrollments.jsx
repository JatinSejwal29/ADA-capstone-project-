import ResourcePage from '../../components/ResourcePage'
import { Badge } from '../../components/ui'

const config = {
  title: 'Enrollments', subtitle: 'Enroll students into course sections', singular: 'Enrollment', endpoint: '/enrollments',
  filters: [{ name: 'status', label: 'Status', options: ['enrolled', 'dropped', 'completed'] }],
  columns: [
    { label: 'Student', render: (r) => `${r.student?.user?.name} (${r.student?.rollNumber})` },
    { label: 'Course', render: (r) => `${r.course?.code} - ${r.course?.title}` },
    { label: 'Section', render: (r) => r.section?.name },
    { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
    { label: 'Enrolled on', render: (r) => new Date(r.enrolledAt).toLocaleDateString() },
  ],
  createFields: [
    { name: 'student', label: 'Student', required: true, optionsFrom: { endpoint: '/students', label: (s) => `${s.user?.name} (${s.rollNumber})` } },
    { name: 'section', label: 'Section', required: true, optionsFrom: { endpoint: '/sections', label: (s) => `${s.course?.code} - Section ${s.name} (${s.academicYear})` } },
  ],
  editFields: [{ name: 'status', label: 'Status', required: true, options: ['enrolled', 'dropped', 'completed'] }],
  toForm: (r) => ({ status: r.status }),
}

export default function Enrollments() { return <ResourcePage config={config} /> }
