
import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react'
import Modal from './Modal'
import Status from './Status'

export default function CrudPage({
  title,
  description,
  columns,
  items,
  setItems,
  fields,
  searchKeys,
  createLabel = 'Add new',
  backendMode = false,
  readOnly = false,
  readOnlyMessage = 'This section has no configured backend endpoint.',
  onCreate,
  onUpdate,
  onDelete
}) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(
    () =>
      items.filter(item =>
        searchKeys.some(key =>
          String(item[key] ?? '')
            .toLowerCase()
            .includes(query.toLowerCase())
        )
      ),
    [items, query, searchKeys]
  )

  const openNew = () => {
    setEditing('new')
    setForm(
      Object.fromEntries(
        fields.map(field => [
          field.name,
          field.type === 'number'
            ? ''
            : (field.defaultValue || '')
        ])
      )
    )
  }

  const openEdit = item => {
    setEditing(item.id)
    setForm({ ...item })
  }

  const save = async event => {
    event.preventDefault()
    if (readOnly || saving) return
    setSaving(true)
    try {
      if (backendMode) {
        if (editing === 'new') await onCreate(form)
        else await onUpdate(editing, form)
      } else if (editing === 'new') {
        setItems(prev => [{ ...form, id: Date.now() }, ...prev])
      } else {
        setItems(prev => prev.map(item => item.id === editing ? { ...item, ...form } : item))
      }
      setEditing(null)
    } catch (error) {
      window.alert(error.response?.data?.message || error.message || 'Could not save this record.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async id => {
    if (readOnly || !window.confirm('Delete this record?')) return
    try {
      if (backendMode) await onDelete(id)
      else setItems(prev => prev.filter(item => item.id !== id))
    } catch (error) {
      window.alert(error.response?.data?.message || error.message || 'Could not delete this record.')
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <div className="eyebrow">BUILDASSET MANAGEMENT</div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>

        <button className="primary-button" onClick={openNew} disabled={readOnly} title={readOnly ? readOnlyMessage : undefined}>
          <Plus size={17} />
          {createLabel}
        </button>
      </div>

      <div className="panel">
        <div className="panel-toolbar">
          <div>
            <b>{title} list</b>
            <small>{filtered.length} records</small>
          </div>

          <div className="table-search">
            <Search size={16} />

            <input
              placeholder="Search records..."
              value={query}
              onChange={event => setQuery(event.target.value)}
            />

            <button onClick={() => setQuery('')}>
              <X size={14} />
            </button>
          </div>
        </div>

        {readOnly && <div className="security-note" role="status">{readOnlyMessage}</div>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map(column => (
                  <th key={column.key}>{column.label}</th>
                ))}
                <th className="actions-col">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  {columns.map(column => (
                    <td key={column.key}>
                      {column.status ? (
                        <Status value={item[column.key]} />
                      ) : column.money ? (
                        `₹${Number(
                          item[column.key] || 0
                        ).toLocaleString('en-IN')}`
                      ) : (
                        item[column.key] || '—'
                      )}
                    </td>
                  ))}

                  <td>
                    <div className="row-actions">
                      <button
                        title="Edit"
                        onClick={() => openEdit(item)}
                        disabled={readOnly}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        title="Delete"
                        className="danger-action"
                        onClick={() => remove(item.id)}
                        disabled={readOnly}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td
                    colSpan={columns.length + 1}
                    className="empty-state"
                  >
                    No records found. Add a record or change your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing !== null && (
        <Modal
          title={
            editing === 'new'
              ? `Add ${title.slice(0, -1)}`
              : `Edit ${title.slice(0, -1)}`
          }
          onClose={() => setEditing(null)}
        >
          <form className="form-grid" onSubmit={save}>
            {fields.map(field => (
              <label
                key={field.name}
                className={field.wide ? 'field-wide' : ''}
              >
                {field.label}

                {field.options ? (
                  <select
                    required={field.required !== false}
                    value={form[field.name] ?? ''}
                    onChange={event =>
                      setForm({
                        ...form,
                        [field.name]: event.target.value
                      })
                    }
                  >
                    <option value="">
                      Select {field.label.toLowerCase()}
                    </option>

                    {field.options.map(option => (
                      <option key={option} value={option}>
                        {option.replaceAll('_', ' ')}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    required={field.required !== false}
                    type={field.type || 'text'}
                    min={field.type === 'number' ? 0 : undefined}
                    value={form[field.name] ?? ''}
                    onChange={event =>
                      setForm({
                        ...form,
                        [field.name]: event.target.value
                      })
                    }
                    placeholder={field.placeholder || field.label}
                  />
                )}
              </label>
            ))}

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>

              <button
                className="primary-button"
                type="submit"
                disabled={saving || readOnly}
              >
                {saving ? 'Saving…' : 'Save record'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
