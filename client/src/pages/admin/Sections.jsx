import ResourcePage from '../../components/ResourcePage'

const fields = [
  { name: 'course', label: 'Course', required: true, optionsFrom: { endpoint: '/courses', label: (c) => `${c.code} - ${c.title}` } },
  { name: 'faculty', label: 'Faculty', required: true, optionsFrom: { endpoint: '/faculty', label: (f) => `${f.user?.name} (${f.employeeId})` } },
  { name: 'name', label: 'Section name', required: true, placeholder: 'A' },
  { name: 'academicYear', label: 'Academic year', required: true, placeholder: '2025-2026' },
  { name: 'capacity', label: 'Capacity', type: 'number', min: 1, max: 300, required: true },
  { name: 'room', label: 'Room' },
]

const config = {
  title: 'Sections', subtitle: 'Course sections and faculty assignments', singular: 'Section', endpoint: '/sections',
  columns: [
    { label: 'Course', render: (r) => `${r.course?.code} - ${r.course?.title}` },
    { label: 'Section', key: 'name' },
    { label: 'Faculty', render: (r) => r.faculty?.user?.name },
    { label: 'Year', key: 'academicYear' },
    { label: 'Capacity', key: 'capacity' },
    { label: 'Room', render: (r) => r.room || '-' },
  ],
  createFields: fields,
  editFields: fields,
  toForm: (r) => ({ course: r.course?._id, faculty: r.faculty?._id, name: r.name, academicYear: r.academicYear, capacity: r.capacity, room: r.room }),
  toPayload: (v) => ({ ...v, capacity: Number(v.capacity) }),
}

export default function Sections() { return <ResourcePage config={config} /> }
