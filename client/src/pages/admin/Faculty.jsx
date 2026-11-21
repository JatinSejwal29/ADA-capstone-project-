import ResourcePage from '../../components/ResourcePage'
import { Badge } from '../../components/ui'
import { DEPARTMENTS, DESIGNATIONS } from '../../constants'

const common = [
  { name: 'employeeId', label: 'Employee ID', required: true },
  { name: 'department', label: 'Department', required: true, options: DEPARTMENTS },
  { name: 'designation', label: 'Designation', required: true, options: DESIGNATIONS },
  { name: 'phone', label: 'Phone' },
]
const account = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
]

const config = {
  title: 'Faculty', subtitle: 'Manage faculty members', singular: 'Faculty', endpoint: '/faculty', searchable: true,
  filters: [
    { name: 'department', label: 'Department', options: DEPARTMENTS },
    { name: 'designation', label: 'Designation', options: DESIGNATIONS },
    { name: 'status', label: 'Status', options: ['active', 'inactive'] },
  ],
  columns: [
    { label: 'Employee ID', key: 'employeeId' },
    { label: 'Name', render: (r) => r.user?.name },
    { label: 'Email', render: (r) => r.user?.email },
    { label: 'Department', key: 'department' },
    { label: 'Designation', key: 'designation' },
    { label: 'Status', render: (r) => <Badge>{r.status}</Badge> },
  ],
  createFields: [...account, { name: 'password', label: 'Password', type: 'password', required: true, minLength: 6 }, ...common],
  editFields: [
    ...account, { name: 'password', label: 'New password', type: 'password', minLength: 6, placeholder: 'Leave blank to keep current' },
    ...common, { name: 'status', label: 'Status', required: true, options: ['active', 'inactive'] },
  ],
  toForm: (r) => ({ name: r.user?.name, email: r.user?.email, employeeId: r.employeeId, department: r.department, designation: r.designation, phone: r.phone, status: r.status }),
}

export default function Faculty() { return <ResourcePage config={config} /> }
