import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import api, { errorMessage } from '../services/api'
import useFetch from '../hooks/useFetch'
import { useToast } from '../context/ToastContext'
import { Card, PageHeader, Table, Pagination, Modal, Field, Async } from './ui'

// A select field that loads its options from an API endpoint.
function RemoteSelect({ field, value, onChange }) {
  const params = useMemo(() => ({ limit: 100 }), [])
  const { data, loading } = useFetch(field.optionsFrom.endpoint, params)
  return (
    <select className="input" required={field.required} value={value} onChange={onChange} disabled={loading}>
      <option value="">{loading ? 'Loading...' : 'Select...'}</option>
      {(data || []).map((row) => <option key={row._id} value={row._id}>{field.optionsFrom.label(row)}</option>)}
    </select>
  )
}

function FormModal({ title, fields, initial, onSubmit, onClose }) {
  const [values, setValues] = useState(initial)
  const [saving, setSaving] = useState(false)
  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSubmit(values).finally(() => setSaving(false))
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {fields.map((f) => (
          <Field key={f.name} label={`${f.label}${f.required ? ' *' : ''}`}>
            {f.optionsFrom ? <RemoteSelect field={f} value={values[f.name] ?? ''} onChange={set(f.name)} />
              : f.options ? (
                <select className="input" required={f.required} value={values[f.name] ?? ''} onChange={set(f.name)}>
                  {!f.required && <option value="">None</option>}
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input className="input" type={f.type || 'text'} required={f.required} minLength={f.minLength} min={f.min} max={f.max}
                  placeholder={f.placeholder} value={values[f.name] ?? ''} onChange={set(f.name)} />
              )}
          </Field>
        ))}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}

// Generic list + create/edit/delete page used by all admin resources.
// config: { title, subtitle, singular, endpoint, columns, searchable, filters, createFields, editFields,
//           toForm(row), toPayload(values, isEdit), canDelete }
export default function ResourcePage({ config }) {
  const toast = useToast()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({})
  const [modal, setModal] = useState(null) // { mode: 'create' | 'edit', row }
  const [deleting, setDeleting] = useState(null)

  const params = useMemo(() => ({ page, limit: 8, ...(search && { q: search }), ...filters }), [page, search, filters])
  const state = useFetch(config.endpoint, params)

  const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v !== undefined && v !== null))

  const save = async (values) => {
    const isEdit = modal.mode === 'edit'
    try {
      const payload = clean(config.toPayload ? config.toPayload(values, isEdit) : values)
      if (isEdit) await api.put(`${config.endpoint}/${modal.row._id}`, payload)
      else await api.post(config.endpoint, payload)
      toast.success(`${config.singular} ${isEdit ? 'updated' : 'created'}`)
      setModal(null)
      state.reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const remove = async () => {
    try {
      await api.delete(`${config.endpoint}/${deleting._id}`)
      toast.success(`${config.singular} deleted`)
      setDeleting(null)
      state.reload()
    } catch (err) {
      toast.error(errorMessage(err))
      setDeleting(null)
    }
  }

  const columns = [
    ...config.columns,
    {
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          {config.editFields && <button className="btn-secondary !px-2" title="Edit" onClick={() => setModal({ mode: 'edit', row })}><Pencil className="h-4 w-4" /></button>}
          <button className="btn-secondary !px-2 text-red-600" title="Delete" onClick={() => setDeleting(row)}><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle}
        action={<button className="btn-primary" onClick={() => setModal({ mode: 'create' })}><Plus className="h-4 w-4" /> Add {config.singular}</button>} />
      <Card>
        <form className="mb-4 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q) }}>
          {config.searchable && (
            <div className="relative min-w-52 flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input className="input !pl-9" placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          )}
          {(config.filters || []).map((f) => (
            <select key={f.name} className="input !w-auto" value={filters[f.name] || ''}
              onChange={(e) => { setPage(1); setFilters((x) => ({ ...x, [f.name]: e.target.value })) }}>
              <option value="">{f.label}: All</option>
              {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
          {config.searchable && <button className="btn-secondary">Search</button>}
        </form>
        <Async state={state} emptyTitle={`No ${config.title.toLowerCase()} found`} emptyMessage="Try changing the filters or add a new record.">
          {state.data && <Table columns={columns} rows={state.data} />}
          <Pagination meta={state.meta} onPage={setPage} />
        </Async>
      </Card>

      {modal && (
        <FormModal
          title={`${modal.mode === 'edit' ? 'Edit' : 'Add'} ${config.singular}`}
          fields={modal.mode === 'edit' ? config.editFields : config.createFields}
          initial={modal.mode === 'edit' ? config.toForm(modal.row) : {}}
          onSubmit={save}
          onClose={() => setModal(null)}
        />
      )}
      {deleting && (
        <Modal title={`Delete ${config.singular}`} onClose={() => setDeleting(null)}>
          <p className="text-sm text-slate-600">This action cannot be undone. Related records may also be removed.</p>
          <div className="mt-5 flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
            <button className="btn-danger" onClick={remove}>Delete</button>
          </div>
        </Modal>
      )}
    </>
  )
}
