import ResourcePage from '../../components/ResourcePage'
import { Badge } from '../../components/ui'
import { DEPARTMENTS, SEMESTERS } from '../../constants'

const fields = [
  { name: 'code', label: 'Course code', required: true },
  { name: 'title', label: 'Title', required: true },
  { name: 'department', label: 'Department', required: true, options: DEPARTMENTS },
  { name: 'credits', label: 'Credits', type: 'number', min: 1, max: 6, required: true },
  { name: 'semester', label: 'Semester', type: 'number', min: 1, max: 12, required: true },
  { name: 'description', label: 'Description' },
]

const config = {
  title: 'Courses', subtitle: 'Manage the course catalogue', singular: 'Course', endpoint: '/courses', searchable: true,
  filters: [{ name: 'department', label: 'Department', options: DEPARTMENTS }, { name: 'semester', label: 'Semester', options: SEMESTERS }],
  columns: [
    { label: 'Code', key: 'code' },
    { label: 'Title', key: 'title' },
    { label: 'Department', key: 'department' },
    { label: 'Credits', key: 'credits' },
    { label: 'Sem', key: 'semester' },
    { label: 'Status', render: (r) => <Badge>{r.isActive ? 'active' : 'inactive'}</Badge> },
  ],
  createFields: fields,
  editFields: [...fields, { name: 'isActive', label: 'Active', required: true, options: ['true', 'false'] }],
  toForm: (r) => ({ ...r, isActive: String(r.isActive) }),
  toPayload: (v, isEdit) => ({
    code: v.code, title: v.title, department: v.department, description: v.description,
    credits: Number(v.credits), semester: Number(v.semester), ...(isEdit && { isActive: v.isActive === 'true' }),
  }),
}

export default function Courses() { return <ResourcePage config={config} /> }
