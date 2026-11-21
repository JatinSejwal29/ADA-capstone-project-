import ResourcePage from '../../components/ResourcePage'
import { Badge } from '../../components/ui'
import { DEPARTMENTS, SEMESTERS } from '../../constants'

const common = [
  { name: 'rollNumber', label: 'Roll number', required: true },
  { name: 'department', label: 'Department', required: true, options: DEPARTMENTS },
  { name: 'semester', label: 'Semester', type: 'number', min: 1, max: 12, required: true },
  { name: 'phone', label: 'Phone' },
]
const account = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
]

const config = {
  title: 'Students', subtitle: 'Manage student records', singular: 'Student', endpoint: '/students', searchable: true,
  filters: [
    { name: 'department', label: 'Department', options: DEPARTMENTS },
    { name: 'semester', label: 'Semester', options: SEMESTERS },
    { name: 'status', label: 'Status', options: ['active', 'inactive', 'graduated'] },
  ],
  columns: [
    { label: 'Roll no.', key: 'rollNumber' },
    { label: 'Name', render: (r) => r.user?.name },
    { label: 'Email', render: (r) => r.user?.email },
    { label: 'Department', key: 'department' },
    { label: 'Sem', key: 'semester' },
    { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
  ],
  createFields: [...account, { name: 'password', label: 'Password', type: 'password', required: true, minLength: 6 }, ...common],
  editFields: [
    ...account, { name: 'password', label: 'New password', type: 'password', minLength: 6, placeholder: 'Leave blank to keep current' },
    ...common, { name: 'status', label: 'Status', required: true, options: ['active', 'inactive', 'graduated'] },
  ],
  toForm: (r) => ({ name: r.user?.name, email: r.user?.email, rollNumber: r.rollNumber, department: r.department, semester: r.semester, phone: r.phone, status: r.status }),
  toPayload: (v) => ({ ...v, semester: Number(v.semester) }),
}

export default function Students() { return <ResourcePage config={config} /> }
